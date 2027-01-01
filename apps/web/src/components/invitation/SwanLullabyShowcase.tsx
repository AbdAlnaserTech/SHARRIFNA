"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Music,
  Volume2,
  VolumeX,
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  SlidersHorizontal,
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  Navigation,
  Share2,
  Copy,
  Check,
  CheckCircle2,
  Users,
  X,
  Globe,
  Plus,
  ShieldCheck,
  Maximize2,
  Star,
  Download,
  Mic,
  Square,
  Lock,
  Grid2x2,
  Heart,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export type SlUsageMode = "full" | "announcement_only" | "reception_only";
export type SlMelodyId = "musicbox" | "piano" | "lullaby" | "custom" | "none";
export type SlVoicePrivacy = "parents_only" | "authorized_guests" | "hidden";
export type SlCropFocus = "center" | "top" | "bottom";
export type SlSceneKey =
  | "boxClosed"
  | "boxOpen"
  | "nursery"
  | "booties"
  | "ballet"
  | "reception"
  | "letter"
  | "lastNote";

export interface SlProgramStation {
  id: string;
  title: string;
  time: string;
  visible: boolean;
}

export interface SlTheatrePhoto {
  id: string;
  src: string;
  caption: string;
  crop: SlCropFocus;
  isPrimary?: boolean;
}

export interface SlRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
  wish?: string;
}

export interface SwanLullabyShowcaseProps {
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
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  maxCompanions?: number;
  isPreview?: boolean;
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void | Promise<void>;
  onRsvpSubmit?: (payload: SlRsvpPayload) => void | Promise<void>;
  storageScope?: string;
  disableLocalDraftOverwrite?: boolean;
}

interface SlPersonalization {
  usageMode: SlUsageMode;
  isTwins: boolean;
  babyName: string;
  familyName: string;
  parentsNames: string;
  guestName: string;
  introPhrase: string;
  invitationText: string;
  parentsMessage: string;
  // Sensitive birth details (hidden by default from live guests!)
  showBirthDetailsToGuests: boolean;
  showBabyPhotoInExport: boolean;
  allowGuestKeepsakeExport: boolean;
  noPersonalPhotos: boolean;
  birthDate: string;
  birthTime: string;
  birthWeight: string;
  birthLength: string;
  birthCity: string;
  // Reception
  eventDate: string;
  timezone: string;
  venue: string;
  city: string;
  address: string;
  arrivalInstructions: string;
  mapUrl: string;
  stations: SlProgramStation[];
  // Music & Voice Notes
  melody: SlMelodyId;
  musicVolume: number;
  voicePrivacy: SlVoicePrivacy;
  // Media
  sceneOverrides: Partial<Record<SlSceneKey, string>>;
  photos: SlTheatrePhoto[];
  hideVideo: boolean;
  classicGallery: boolean;
  reduceMotionManual: boolean;
  closingText: string;
  sections: {
    showVoice: boolean;
    showPearls: boolean;
    showCountdown: boolean;
    showTheatre: boolean;
    showReception: boolean;
    showLetter: boolean;
    showRoute: boolean;
    showNecklace: boolean;
    showFeather: boolean;
  };
}

const DEFAULT_SCENES: Record<SlSceneKey, string> = {
  boxClosed: "/images/templates/newborn-swan-lullaby/01-music-box-closed.webp",
  boxOpen: "/images/templates/newborn-swan-lullaby/02-music-box-open.webp",
  nursery: "/images/templates/newborn-swan-lullaby/03-swan-nursery.webp",
  booties: "/images/templates/newborn-swan-lullaby/04-booties.webp",
  ballet: "/images/templates/newborn-swan-lullaby/05-ballet-theatre.webp",
  reception: "/images/templates/newborn-swan-lullaby/06-reception.webp",
  letter: "/images/templates/newborn-swan-lullaby/07-pearl-letter.webp",
  lastNote: "/images/templates/newborn-swan-lullaby/08-last-note.webp",
};

const DEFAULT_VIDEO = "/videos/themes/reel_swan_lullaby.mp4";
const TIMEZONES = ["Asia/Riyadh", "Asia/Dubai", "Asia/Kuwait", "Asia/Qatar", "Asia/Amman", "Africa/Cairo", "Europe/London"];

// Deterministic white feathers (zero Math.random)
const FEATHERS = [
  { x: 14, d: 0, dur: 9.2 },
  { x: 38, d: 1.5, dur: 11.4 },
  { x: 64, d: 0.8, dur: 10.1 },
  { x: 84, d: 2.3, dur: 9.8 },
];

// Original gentle Web Audio note sequences (zero copyrighted music!)
const ORIGINAL_MELODIES: Record<"musicbox" | "piano" | "lullaby", { notes: number[]; tempoMs: number; wave: OscillatorType }> = {
  musicbox: { notes: [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33], tempoMs: 420, wave: "sine" },
  piano: { notes: [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 293.66], tempoMs: 560, wave: "triangle" },
  lullaby: { notes: [392.0, 493.88, 587.33, 493.88, 523.25, 440.0, 392.0, 329.63], tempoMs: 640, wave: "sine" },
};

function sanitizeUrl(url?: string | null): string | null {
  if (!url) return null;
  const t = url.trim();
  if (!t) return null;
  if (/^https?:\/\//i.test(t) || t.startsWith("/")) return t;
  return null;
}

/** Mechanical rotating gear SVG keeping center digit perfectly upright & readable */
function MechanicalGearUnit({ value, label, reverse = false, spin = true }: { value: number; label: string; reverse?: boolean; spin?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative w-20 h-20 sm:w-22 sm:h-22 flex items-center justify-center">
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full"
          style={{
            animation: spin ? `${reverse ? "slGearRev" : "slGearFwd"} 24s linear infinite` : undefined,
          }}
          aria-hidden="true"
        >
          <circle cx="50" cy="50" r="38" fill="#FFF9F5" fillOpacity="0.92" stroke="#D8BA91" strokeWidth="3.5" />
          <circle cx="50" cy="50" r="31" fill="none" stroke="#B87D91" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="3 4" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
            <rect
              key={a}
              x="47"
              y="4"
              width="6"
              height="10"
              rx="2"
              fill="#D8BA91"
              transform={`rotate(${a} 50 50)`}
            />
          ))}
        </svg>
        <span className="absolute text-xl font-bold text-[#784B61] tabular-nums">
          {String(Math.max(0, value)).padStart(2, "0")}
        </span>
      </div>
      <span className="text-[11px] font-semibold text-[#784B61]">{label}</span>
    </div>
  );
}

/** Graceful SVG porcelain swan emblem — zero emojis */
function PorcelainSwanIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 56" className={className} fill="none" aria-hidden="true">
      <path d="M14 40 C16 26, 26 26, 32 34 C34 22, 30 10, 22 10 C17 10, 15 15, 19 18" stroke="#784B61" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M12 41 C24 47, 44 46, 54 34 C46 31, 36 33, 30 38 C24 31, 16 32, 12 41 Z" fill="#FFF9F5" stroke="#D8BA91" strokeWidth="1.8" />
      <path d="M18 11 L13 13 L18 14 Z" fill="#D8BA91" />
      <circle cx="21" cy="12" r="1.2" fill="#784B61" />
    </svg>
  );
}

export function SwanLullabyShowcase({
  headlineAr,
  headlineEn,
  hostsAr,
  hostsEn,
  poemAr,
  poemEn,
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
  customPhotoUrl,
  heroVideoUrl,
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  maxCompanions = 3,
  isPreview = true,
  onToggleLocale,
  onRsvpConfirm,
  onRsvpSubmit,
  storageScope = "preview",
  disableLocalDraftOverwrite = false,
}: SwanLullabyShowcaseProps) {
  const [lang, setLang] = useState<"ar" | "en">(locale);
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";

  useEffect(() => setLang(locale), [locale]);
  const storageKey = `invailix:newborn-princess-blossom-v2:${storageScope}`;

  const buildDefaults = useCallback((): SlPersonalization => {
    const baby = (isAr ? headlineAr : headlineEn) || (isPreview ? (isAr ? "ليان" : "Layan") : "");
    return {
      usageMode: "full",
      isTwins: false,
      babyName: baby,
      familyName: "",
      parentsNames: (isAr ? hostsAr : hostsEn) || (isPreview ? (isAr ? "بكل الحب من بابا وماما" : "With love from Mom & Dad") : ""),
      guestName: guestNameProp || "",
      introPhrase: isAr ? "إلى من نحب" : "To those we love",
      invitationText:
        (isAr ? poemAr : poemEn) ||
        (isPreview ? (isAr ? "الحمد لله على تمام النعمة — ازدانت حياتنا بقدوم صغيرتنا لتجعل للحياة لحناً أجمل" : "A little melody is born — welcome to our joyful celebration.") : ""),
      parentsMessage: isPreview ? (isAr ? "يا أجمل نغمة في حياتنا، حفظكِ الله وأدام عليكِ الخير والسعادة" : "Our sweetest melody, may your life always shine with grace.") : "",
      // Strict privacy defaults: hidden on live published invitations unless opted in
      showBirthDetailsToGuests: isPreview,
      showBabyPhotoInExport: isPreview && Boolean(customPhotoUrl),
      allowGuestKeepsakeExport: isPreview,
      noPersonalPhotos: false,
      birthDate: isPreview ? "2027-07-04" : "",
      birthTime: isPreview ? "08:40" : "",
      birthWeight: isPreview ? (isAr ? "3.0 كجم" : "3.0 kg") : "",
      birthLength: isPreview ? (isAr ? "49 سم" : "49 cm") : "",
      birthCity: isPreview ? (isAr ? "الرياض" : "Riyadh") : "",
      eventDate: eventDate || "2027-07-24T16:30:00.000Z",
      timezone: timezone || "Asia/Riyadh",
      venue: (isAr ? venueAr : venueEn) || (isPreview ? (isAr ? "قاعة اللؤلؤ والباليه" : "Pearl Ballet Suite") : ""),
      city: (isAr ? cityAr : cityEn) || (isPreview ? (isAr ? "الرياض" : "Riyadh") : ""),
      address: (isAr ? addressAr : addressEn) || (isPreview ? (isAr ? "حي الياسمين · الرياض" : "Al-Yasmin · Riyadh") : ""),
      arrivalInstructions: isAr ? "المدخل الشرقي — تتوفر خدمة صف السيارات" : "East entrance — valet parking available",
      mapUrl: mapUrl || "",
      stations: isPreview
        ? [
            { id: "st-1", title: isAr ? "استقبال الضيوف" : "Welcome", time: "19:30", visible: true },
            { id: "st-2", title: isAr ? "الضيافة والحلويات" : "Sweet Table", time: "20:30", visible: true },
            { id: "st-3", title: isAr ? "التصوير" : "Portraits", time: "21:15", visible: true },
            { id: "st-4", title: isAr ? "توزيع الهدايا والختام" : "Favors & Close", time: "22:30", visible: true },
          ]
        : [],
      melody: "musicbox",
      musicVolume: 0.35,
      voicePrivacy: "parents_only",
      sceneOverrides: {},
      // ZERO default baby photos!
      photos: [],
      hideVideo: false,
      classicGallery: false,
      reduceMotionManual: false,
      closingText: (isAr ? closingMessageAr : closingMessageEn) || (isAr ? "وجاءت صغيرتنا لتملأ حياتنا حباً ولحناً" : "Our little swan arrived to fill our lives with melody"),
      sections: {
        showVoice: true,
        showPearls: true,
        showCountdown: true,
        showTheatre: true,
        showReception: true,
        showLetter: true,
        showRoute: true,
        showNecklace: true,
        showFeather: true,
      },
    };
  }, [isAr, isPreview, headlineAr, headlineEn, hostsAr, hostsEn, guestNameProp, poemAr, poemEn, customPhotoUrl, eventDate, timezone, venueAr, venueEn, cityAr, cityEn, addressAr, addressEn, mapUrl, closingMessageAr, closingMessageEn]);

  const [data, setData] = useState<SlPersonalization>(buildDefaults);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReducedMotion(mq.matches);
    const fn = (e: MediaQueryListEvent) => setSystemReducedMotion(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  const reducedMotion = systemReducedMotion || data.reduceMotionManual;

  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!disableLocalDraftOverwrite) {
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SlPersonalization>;
          setData((prev) => ({
            ...prev,
            ...parsed,
            sections: { ...prev.sections, ...(parsed.sections || {}) },
            sceneOverrides: { ...prev.sceneOverrides, ...(parsed.sceneOverrides || {}) },
            photos: Array.isArray(parsed.photos) ? parsed.photos : prev.photos,
            stations: Array.isArray(parsed.stations) ? parsed.stations : prev.stations,
          }));
        }
      } catch {}
    }
    setHydrated(true);
  }, [storageKey, disableLocalDraftOverwrite]);

  useEffect(() => {
    if (!hydrated || disableLocalDraftOverwrite || typeof window === "undefined") return;
    try { window.localStorage.setItem(storageKey, JSON.stringify(data)); } catch {}
  }, [data, hydrated, disableLocalDraftOverwrite, storageKey]);

  const getScene = useCallback((k: SlSceneKey) => data.sceneOverrides[k] || DEFAULT_SCENES[k], [data.sceneOverrides]);
  const showAnnouncementParts = data.usageMode !== "reception_only";
  const showReceptionParts = data.usageMode !== "announcement_only";

  // === ORIGINAL WEB AUDIO MUSIC BOX ENGINE (no copyrighted audio, starts only after user click!) ===
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicTimerRef = useRef<number | null>(null);
  const customAudioRef = useRef<HTMLAudioElement | null>(null);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicDucked, setMusicDucked] = useState(false);

  const stopMusic = useCallback(() => {
    if (musicTimerRef.current) {
      window.clearInterval(musicTimerRef.current);
      musicTimerRef.current = null;
    }
    if (customAudioRef.current) {
      customAudioRef.current.pause();
    }
    setMusicPlaying(false);
  }, []);

  const startMusic = useCallback(() => {
    if (data.melody === "none") return;
    if (data.melody === "custom" && customAudioUrl) {
      if (customAudioRef.current) {
        customAudioRef.current.volume = Math.max(0, Math.min(1, data.musicVolume * (musicDucked ? 0.2 : 1)));
        customAudioRef.current.play().catch(() => {});
        setMusicPlaying(true);
      }
      return;
    }
    const spec = ORIGINAL_MELODIES[data.melody === "custom" ? "musicbox" : data.melody];
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AC();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      if (musicTimerRef.current) window.clearInterval(musicTimerRef.current);
      let step = 0;
      const playNote = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = spec.wave;
        osc.frequency.value = spec.notes[step % spec.notes.length] ?? 523.25;
        const vol = Math.max(0.005, data.musicVolume * (musicDucked ? 0.2 : 1) * 0.14);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + spec.tempoMs / 1000);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + spec.tempoMs / 1000 + 0.05);
        step += 1;
      };
      playNote();
      musicTimerRef.current = window.setInterval(playNote, spec.tempoMs);
      setMusicPlaying(true);
    } catch {}
  }, [data.melody, data.musicVolume, customAudioUrl, musicDucked]);

  useEffect(() => {
    if (customAudioRef.current) {
      customAudioRef.current.volume = Math.max(0, Math.min(1, data.musicVolume * (musicDucked ? 0.2 : 1)));
    }
  }, [data.musicVolume, musicDucked]);

  useEffect(() => () => { stopMusic(); }, [stopMusic]);

  // === REAL MediaRecorder VOICE NOTES (Mom & Dad — releases mic cleanly, handles denial!) ===
  const [momVoiceUrl, setMomVoiceUrl] = useState<string | null>(null);
  const [dadVoiceUrl, setDadVoiceUrl] = useState<string | null>(null);
  const [recordingWho, setRecordingWho] = useState<"mom" | "dad" | null>(null);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const recChunksRef = useRef<Blob[]>([]);
  const recTimerRef = useRef<number | null>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const [playingVoice, setPlayingVoice] = useState<"mom" | "dad" | null>(null);

  const stopRecording = useCallback(() => {
    if (recTimerRef.current) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (mediaRecRef.current && mediaRecRef.current.state !== "inactive") {
      mediaRecRef.current.stop();
    }
    setRecordingWho(null);
  }, []);

  const startRecording = async (who: "mom" | "dad") => {
    setMicError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMicError(isAr ? "المتصفح لا يدعم التسجيل المباشر — يمكنكِ رفع ملف صوتي بدلاً من ذلك." : "Direct recording unavailable — please upload an audio file instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" : "";
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      recChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(recChunksRef.current, { type: mime || "audio/webm" });
        const url = URL.createObjectURL(blob);
        if (who === "mom") setMomVoiceUrl(url);
        else setDadVoiceUrl(url);
        // Always release microphone tracks!
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecRef.current = recorder;
      recorder.start();
      setRecordingWho(who);
      setRecordSeconds(0);
      recTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => {
          if (s + 1 >= 60) {
            stopRecording();
            return 60;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setMicError(isAr ? "تم رفض إذن الميكروفون أو غير متاح — استخدمي رفع ملف صوتي كبديل آمن." : "Microphone permission denied — please upload an audio file instead.");
    }
  };

  useEffect(() => () => { stopRecording(); }, [stopRecording]);

  const playVoiceNote = (who: "mom" | "dad", url: string) => {
    setMusicDucked(true);
    if (voiceAudioRef.current) {
      voiceAudioRef.current.src = url;
      voiceAudioRef.current.play().catch(() => {});
      setPlayingVoice(who);
    }
  };

  // === SCENE 01 — INTERACTIVE ROTARY MUSIC BOX KEY ===
  const [stage, setStage] = useState<"wind" | "video" | "canvas">("wind");
  const [keyTurns, setKeyTurns] = useState(0); // 0..360 deg
  const [boxClosing, setBoxClosing] = useState(false);

  const hasCustomVideo = Boolean(heroVideoUrl && heroVideoUrl !== DEFAULT_VIDEO && !heroVideoUrl.includes("reel_newborn_princess_blossom"));
  const canShowVideo = !data.hideVideo;
  const resolvedVideoSrc = hasCustomVideo ? heroVideoUrl : DEFAULT_VIDEO;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const openMusicBox = () => {
    setKeyTurns(360);
    setBoxClosing(false);
    window.setTimeout(() => {
      if (canShowVideo && resolvedVideoSrc) setStage("video");
      else setStage("canvas");
    }, reducedMotion ? 80 : 650);
  };

  const handleWindStep = () => {
    const next = Math.min(360, keyTurns + 120);
    setKeyTurns(next);
    if (next >= 360) openMusicBox();
  };

  const handleReplay = () => {
    setBoxClosing(false);
    if (canShowVideo && resolvedVideoSrc) {
      setStage("video");
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
      }
      setIsPlaying(true);
    } else {
      setKeyTurns(0);
      setStage("wind");
    }
  };

  // === COUNTDOWN (ASIA/RIYADH, ZERO NEGATIVE VALUES) ===
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const targetMs = useMemo(() => {
    const p = new Date(data.eventDate).getTime();
    return Number.isFinite(p) ? p : Date.now() + 86_400_000 * 14;
  }, [data.eventDate]);
  const remMs = Math.max(0, targetMs - nowMs);
  const days = Math.floor(remMs / 86_400_000);
  const hours = Math.floor((remMs / 3_600_000) % 24);
  const minutes = Math.floor((remMs / 60_000) % 60);
  const seconds = Math.floor((remMs / 1000) % 60);

  const formattedDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(isAr ? "ar-SA-u-nu-latn" : "en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: data.timezone || "Asia/Riyadh",
      }).format(new Date(targetMs));
    } catch {
      return data.eventDate;
    }
  }, [isAr, targetMs, data.timezone, data.eventDate]);

  // === EXCLUSIVE — NECKLACE OF LOVE RSVP (1 pearl per confirmed guest, idempotent!) ===
  const [rsvpGuestName, setRsvpGuestName] = useState(data.guestName || "");
  const [rsvpChoice, setRsvpChoice] = useState<"CONFIRMED" | "DECLINED" | "">("");
  const [companions, setCompanions] = useState(0);
  const [rsvpWish, setRsvpWish] = useState("");
  const [rsvpState, setRsvpState] = useState<"idle" | "saved_live" | "preview_only">("idle");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [myPearlAdded, setMyPearlAdded] = useState(false);

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpChoice || !rsvpGuestName.trim()) {
      setRsvpError(isAr ? "يرجى إدخال الاسم واختيار حالة الحضور" : "Please enter name & attendance");
      return;
    }
    setRsvpError(null);
    setRsvpSubmitting(true);
    try {
      if (onRsvpSubmit) {
        await onRsvpSubmit({ status: rsvpChoice, companionsConfirmed: rsvpChoice === "CONFIRMED" ? companions : 0, guestName: rsvpGuestName.trim(), wish: rsvpWish.trim() || undefined });
        setRsvpState("saved_live");
      } else if (onRsvpConfirm && !isPreview) {
        await onRsvpConfirm();
        setRsvpState("saved_live");
      } else {
        setRsvpState("preview_only");
      }
      // Idempotent single pearl tied strictly to CONFIRMED status (1 pearl regardless of companions!)
      setMyPearlAdded(rsvpChoice === "CONFIRMED");
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : isAr ? "تعذر الحفظ" : "Save failed");
    } finally {
      setRsvpSubmitting(false);
    }
  };

  // === EXCLUSIVE — MEMORY FEATHER PNG EXPORT (ZERO private audio URLs!) ===
  const [featherMsg, setFeatherMsg] = useState<string | null>(null);
  const exportMemoryFeather = async (fmt: "square" | "story") => {
    const width = 1080;
    const height = fmt === "story" ? 1920 : 1080;
    setFeatherMsg(null);
    try {
      if (typeof document !== "undefined" && document.fonts) await document.fonts.ready;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("No canvas");

      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, "#FFF9F5");
      grad.addColorStop(0.55, "#F5E8DB");
      grad.addColorStop(1, "#EBC6CF");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = "#D8BA91";
      ctx.lineWidth = 6;
      ctx.strokeRect(52, 52, width - 104, height - 104);
      ctx.strokeStyle = "#B87D91";
      ctx.lineWidth = 2;
      ctx.strokeRect(72, 72, width - 144, height - 144);

      ctx.direction = isAr ? "rtl" : "ltr";
      ctx.textAlign = "center";
      ctx.fillStyle = "#B87D91";
      ctx.font = `bold ${fmt === "story" ? 44 : 36}px "Cairo", "Tajawal", sans-serif`;
      ctx.fillText(isAr ? "ريشة الذكرى · لحن البجعة" : "MEMORY FEATHER · SWAN LULLABY", width / 2, fmt === "story" ? 260 : 175);

      ctx.fillStyle = "#784B61";
      ctx.font = `bold ${fmt === "story" ? 76 : 60}px "Cairo", "Tajawal", sans-serif`;
      ctx.fillText(data.babyName || (isAr ? "صغيرتنا" : "Our Little Swan"), width / 2, fmt === "story" ? 450 : 320);

      if (data.showBirthDetailsToGuests && data.birthDate) {
        ctx.fillStyle = "#784B61";
        ctx.font = `34px "Cairo", "Tajawal", sans-serif`;
        ctx.fillText(data.birthDate, width / 2, fmt === "story" ? 560 : 415);
      }

      if (data.parentsMessage) {
        ctx.fillStyle = "#784B61";
        ctx.font = `32px "Cairo", "Tajawal", sans-serif`;
        ctx.fillText(data.parentsMessage.slice(0, 68), width / 2, fmt === "story" ? 700 : 530);
      }

      ctx.fillStyle = "#B87D91";
      ctx.font = `bold 32px "Cairo", "Tajawal", sans-serif`;
      ctx.fillText(data.familyName || data.parentsNames, width / 2, height - 210);
      ctx.font = "bold 24px sans-serif";
      ctx.fillText("INVAILIX · SWAN LULLABY", width / 2, height - 110);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `swan-lullaby-feather-${width}x${height}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setFeatherMsg(isAr ? `تم إنشاء وتنزيل ريشة الذكرى (${width}×${height} PNG)` : `Downloaded (${width}×${height} PNG)`);
    } catch {
      setFeatherMsg(isAr ? "تعذر التصدير الآن" : "Export failed");
    }
  };

  // Copy & Map
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const safeMapHref = useMemo(() => {
    const c = sanitizeUrl(data.mapUrl);
    if (c) return c;
    const q = encodeURIComponent([data.venue, data.city].filter(Boolean).join(" "));
    return `https://www.google.com/maps/search/?api=1&query=${q || "Riyadh"}`;
  }, [data.mapUrl, data.venue, data.city]);

  const handleCopy = (t: string, k: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(t).catch(() => {});
    setCopiedKey(k);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleShare = () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({ title: data.babyName, text: data.closingText, url }).catch(() => {});
    } else if (url) {
      handleCopy(url, "share");
    }
  };

  // Drawer & Photos
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState<SlTheatrePhoto | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"baby" | "audio" | "mode" | "media">("baby");
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const handleAddPhoto = (file?: File | null) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      if (typeof r.result === "string") {
        setData((p) => ({
          ...p,
          photos: [...p.photos, { id: `sl-p-${Date.now()}`, src: r.result as string, caption: isAr ? "لحظة دافئة" : "Sweet moment", crop: "center" }],
        }));
      }
    };
    r.readAsDataURL(file);
  };

  const moveItem = <T,>(arr: T[], idx: number, delta: -1 | 1): T[] => {
    const n = idx + delta;
    if (n < 0 || n >= arr.length) return arr;
    const c = [...arr];
    const [it] = c.splice(idx, 1);
    if (it === undefined) return arr;
    c.splice(n, 0, it);
    return c;
  };

  const containerWidth = viewportMode === "tablet" ? "max-w-2xl mx-auto" : "max-w-xl mx-auto";
  const fontStyle = fontFamilyCss ? { fontFamily: fontFamilyCss } : undefined;
  const visibleStations = data.stations.filter((s) => s.visible);
  const inputClass =
    "w-full rounded-xl bg-[#FFF9F5] border border-[#B87D91]/40 px-3 py-2 text-xs text-[#784B61] placeholder:text-[#784B61]/45 focus:outline-none focus:border-[#784B61]";

  const pearlItems = useMemo(() => {
    if (!data.showBirthDetailsToGuests) return [];
    return [
      data.birthDate && { l: isAr ? "تاريخ الولادة" : "Birth Date", v: data.birthDate },
      data.birthTime && { l: isAr ? "ساعة الولادة" : "Birth Time", v: data.birthTime },
      data.birthWeight && { l: isAr ? "الوزن" : "Weight", v: data.birthWeight },
      data.birthLength && { l: isAr ? "الطول" : "Length", v: data.birthLength },
      data.birthCity && { l: isAr ? "مدينة الولادة" : "City", v: data.birthCity },
      data.parentsMessage && { l: isAr ? "رسالة الوالدين" : "Parents' Note", v: data.parentsMessage },
    ].filter((x): x is { l: string; v: string } => Boolean(x));
  }, [data, isAr]);

  const canGuestHearVoice = data.voicePrivacy === "authorized_guests" || (isPreview && data.voicePrivacy !== "hidden");

  return (
    <div
      dir={dir}
      data-testid="swan-lullaby-root"
      style={fontStyle}
      className="relative w-full min-h-[100svh] bg-[#F5E8DB] text-[#784B61] overflow-x-clip selection:bg-[#EBC6CF]"
    >
      <style>{`
        @keyframes slGearFwd { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes slGearRev { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes slFeatherDrift {
          0% { transform: translateY(-10px) rotate(-10deg); opacity: 0; }
          20% { opacity: 0.85; }
          100% { transform: translateY(360px) rotate(35deg); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-testid="swan-lullaby-root"] * { animation: none !important; transition-duration: 0.01ms !important; }
        }
      `}</style>

      <audio ref={customAudioRef} src={customAudioUrl || undefined} loop className="hidden" />
      <audio
        ref={voiceAudioRef}
        className="hidden"
        onEnded={() => { setPlayingVoice(null); setMusicDucked(false); }}
        onPause={() => { setPlayingVoice(null); setMusicDucked(false); }}
      />

      {/* Sticky Contained Header with Musical Note Control */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[#FFF9F5]/90 border-b border-[#D8BA91]/40">
        <div className={`${containerWidth} px-3 sm:px-4 h-12 flex items-center justify-between gap-2`}>
          <div className="flex items-center gap-2 min-w-0">
            <PorcelainSwanIcon className="w-7 h-6 shrink-0" />
            <span className="text-xs font-bold text-[#784B61] truncate">{isAr ? "لحن البجعة" : "Swan Lullaby"}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => (musicPlaying ? stopMusic() : startMusic())}
              data-testid="sl-music-toggle"
              aria-label={musicPlaying ? (isAr ? "إيقاف اللحن" : "Mute music") : isAr ? "تشغيل اللحن" : "Play music"}
              className={`p-1.5 rounded-full border ${musicPlaying ? "bg-[#B87D91] border-[#784B61] text-[#FFF9F5]" : "bg-[#FFF9F5] border-[#D8BA91] text-[#784B61]"}`}
            >
              {musicPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <Music className="w-3.5 h-3.5" />}
            </button>
            <button type="button" onClick={() => { const n = isAr ? "en" : "ar"; setLang(n); onToggleLocale?.(n); }} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF9F5] border border-[#D8BA91] text-[11px] font-semibold">
              <Globe className="w-3.5 h-3.5 text-[#B87D91]" />
              <span>{isAr ? "EN" : "ع"}</span>
            </button>
            <button type="button" onClick={() => setDrawerOpen(true)} data-testid="sl-open-customize-btn" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#784B61] text-[#FFF9F5] text-[11px] font-semibold">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{isAr ? "تخصيص" : "Customize"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* SCENE 01 — WIND THE MUSIC BOX (01-music-box-closed.webp) */}
      {stage === "wind" && (
        <section data-testid="sl-wind-screen" className="relative min-h-[calc(100svh-3rem)] flex flex-col items-center justify-end overflow-hidden bg-[#EBC6CF]">
          <img src={getScene("boxClosed")} alt={isAr ? "صندوق الموسيقى المغلق" : "Closed porcelain music box"} className="absolute inset-0 w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#784B61]/90 via-[#784B61]/25 to-transparent" />

          {/* Interactive Rotary Winding Key */}
          <button
            type="button"
            onClick={handleWindStep}
            data-testid="sl-wind-key-btn"
            aria-label={isAr ? "أدر المقبض لتبدأ الحكاية" : "Turn key to wind music box"}
            className="relative z-10 mb-5 w-24 h-24 rounded-full bg-[#FFF9F5]/90 border-4 border-[#D8BA91] shadow-2xl flex items-center justify-center transition-transform active:scale-95"
          >
            <svg
              viewBox="0 0 80 80"
              className="w-16 h-16 transition-transform duration-500"
              style={{ transform: `rotate(${keyTurns}deg)` }}
              aria-hidden="true"
            >
              <circle cx="40" cy="40" r="9" fill="#D8BA91" stroke="#784B61" strokeWidth="2" />
              <path d="M40 12 C28 12, 24 26, 36 33 L44 33 C56 26, 52 12, 40 12 Z" fill="none" stroke="#784B61" strokeWidth="3" />
              <path d="M40 68 C28 68, 24 54, 36 47 L44 47 C56 54, 52 68, 40 68 Z" fill="none" stroke="#784B61" strokeWidth="3" />
            </svg>
          </button>

          <div className="relative z-10 w-full max-w-md px-5 pb-10 text-center space-y-2.5 text-[#FFF9F5]">
            <p className="text-xs font-semibold text-[#F5E8DB]">{data.introPhrase}</p>
            <h1 className="text-2xl sm:text-3xl font-bold drop-shadow">
              {isAr ? "هناك لحن صغير ينتظر أن تسمعوه" : "A little melody awaits to be heard"}
            </h1>
            <p className="text-xs text-[#FFF9F5]/90">{isAr ? "أدر المقبض لتبدأ الحكاية" : "Turn the key to begin"} ({Math.round((keyTurns / 360) * 100)}%)</p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <button type="button" onClick={openMusicBox} data-testid="sl-open-box-btn" className="px-6 py-2.5 rounded-full bg-[#FFF9F5] text-[#784B61] text-xs font-bold shadow-lg">
                {isAr ? "افتحي الصندوق" : "Open Music Box"}
              </button>
              <button type="button" onClick={() => setStage("canvas")} data-testid="sl-skip-intro-btn" className="px-4 py-2.5 rounded-full bg-[#784B61]/80 border border-[#FFF9F5]/40 text-xs font-semibold text-[#FFF9F5]">
                {isAr ? "تخطي المقدمة" : "Skip Intro"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* SCENE 02 — THE SWAN AWAKENS VIDEO (reel_swan_lullaby.mp4) */}
      {stage === "video" && (
        <section data-testid="sl-video-stage" className="relative min-h-[calc(100svh-3rem)] bg-[#784B61] flex flex-col items-center justify-center overflow-hidden">
          <img src={getScene("boxOpen")} alt="Open music box poster" className="absolute inset-0 w-full h-full object-cover opacity-40" />
          {resolvedVideoSrc && canShowVideo && (
            <video
              ref={videoRef}
              src={resolvedVideoSrc}
              poster={getScene("boxOpen")}
              autoPlay
              muted={isMuted}
              playsInline
              preload="metadata"
              onEnded={() => setStage("canvas")}
              onError={() => setStage("canvas")}
              className="relative z-10 w-full max-h-[85svh] object-contain"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 z-20 p-4 bg-gradient-to-t from-[#784B61] via-[#784B61]/80 to-transparent">
            <div className={`${containerWidth} flex flex-wrap justify-center gap-2`}>
              <button type="button" onClick={() => { const v = videoRef.current; if (!v) return; if (v.paused) { v.play().catch(() => {}); setIsPlaying(true); } else { v.pause(); setIsPlaying(false); } }} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFF9F5] text-[#784B61] text-xs font-semibold">
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}</span>
              </button>
              <button type="button" onClick={() => { const v = videoRef.current; if (!v) return; v.muted = !v.muted; setIsMuted(v.muted); }} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#B87D91] text-[#FFF9F5] text-xs font-semibold">
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isMuted ? (isAr ? "صوت" : "Sound") : isAr ? "كتم" : "Mute"}</span>
              </button>
              <button type="button" onClick={() => setStage("canvas")} data-testid="sl-video-skip" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D8BA91] text-[#784B61] text-xs font-bold">
                <SkipForward className="w-3.5 h-3.5" />
                <span>{isAr ? "الدخول إلى الدعوة" : "Enter"}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* MAIN JOURNEY CANVAS */}
      {stage === "canvas" && (
        <div data-testid="sl-journey-canvas" className="relative pb-14 pt-5 space-y-10">
          {/* SCENE 03 — THE SILK NAME REVEAL (03-swan-nursery.webp) */}
          <section data-testid="sl-silk-name" className={`${containerWidth} px-3 sm:px-4`}>
            <div className="relative rounded-[2rem] overflow-hidden border-2 border-[#D8BA91]/70 shadow-xl min-h-[450px] flex items-end">
              <img src={getScene("nursery")} alt={isAr ? "غرفة المولودة" : "Swan nursery"} className="absolute inset-0 w-full h-full object-cover object-center" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#784B61]/92 via-[#784B61]/30 to-transparent" />
              <div className="relative z-10 w-full p-6 sm:p-8 text-center space-y-2.5 text-[#FFF9F5]">
                <p className="text-xs font-semibold text-[#F5E8DB]">{data.invitationText}</p>
                <div className="flex items-center justify-center gap-3 py-1">
                  <span className="h-[2px] w-12 bg-gradient-to-r from-transparent to-[#EBC6CF]" />
                  <PorcelainSwanIcon className="w-8 h-7" />
                  <span className="h-[2px] w-12 bg-gradient-to-l from-transparent to-[#EBC6CF]" />
                </div>
                <h1 className="text-4xl sm:text-5xl font-bold text-[#FFF9F5] break-words">
                  {data.babyName || (isPreview ? (isAr ? "ليان" : "Layan") : "")}
                </h1>
                <p className="text-xs text-[#EBC6CF]">{data.parentsNames}</p>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  <button type="button" onClick={handleReplay} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF9F5]/20 border border-[#FFF9F5]/40 text-[11px]">
                    <RotateCcw className="w-3 h-3" /><span>{isAr ? "إعادة اللحن" : "Replay"}</span>
                  </button>
                  <button type="button" onClick={() => setDrawerOpen(true)} data-testid="sl-journey-customize-btn" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF9F5] text-[#784B61] text-[11px] font-bold">
                    <SlidersHorizontal className="w-3 h-3" /><span>{isAr ? "تخصيص والصوت" : "Edit & Voice"}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* EXCLUSIVE — FIRST LOVE VOICE NOTE (MOM & DAD) */}
          {data.sections.showVoice && data.voicePrivacy !== "hidden" && (
            <section data-testid="sl-voice-note" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#FFF9F5] border-2 border-[#D8BA91]/60 p-5 sm:p-6 shadow-lg text-center space-y-3">
                <PorcelainSwanIcon className="w-10 h-8 mx-auto" />
                <h2 className="text-lg font-bold text-[#784B61]">{isAr ? "اسمعوا أول رسالة لصغيرتنا" : "Hear our first message"}</h2>
                {!canGuestHearVoice ? (
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#B87D91] font-semibold">
                    <Lock className="w-3.5 h-3.5" />
                    <span>{isAr ? "الرسالة الصوتية خاصة بالوالدين فقط" : "Voice notes are private to parents only"}</span>
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {([
                      { id: "mom" as const, ar: "رسالة من الأم", url: momVoiceUrl },
                      { id: "dad" as const, ar: "رسالة من الأب", url: dadVoiceUrl },
                    ]).map((vn) => (
                      <div key={vn.id} className="rounded-2xl bg-[#F5E8DB]/70 border border-[#D8BA91]/50 p-3 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#784B61]">{vn.ar}</span>
                        {vn.url ? (
                          <button type="button" onClick={() => playVoiceNote(vn.id, vn.url!)} className="px-3 py-1 rounded-full bg-[#784B61] text-[#FFF9F5] text-[10px] font-bold">
                            {playingVoice === vn.id ? (isAr ? "جارٍ التشغيل" : "Playing") : isAr ? "استمع" : "Play"}
                          </button>
                        ) : (
                          <button type="button" onClick={() => { setDrawerTab("audio"); setDrawerOpen(true); }} className="px-3 py-1 rounded-full border border-[#B87D91] text-[#784B61] text-[10px] font-semibold">
                            {isAr ? "سجّلي الآن" : "Record"}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* SCENE 04 — PEARLS OF ARRIVAL (04-booties.webp) */}
          {showAnnouncementParts && data.sections.showPearls && pearlItems.length > 0 && (
            <section data-testid="sl-pearls-arrival" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="relative rounded-[2rem] overflow-hidden border border-[#D8BA91]/60 shadow-lg bg-[#FFF9F5]">
                <img src={getScene("booties")} alt={isAr ? "حذاء المولودة" : "Blush baby booties"} className="w-full h-44 object-cover object-center" />
                <div className="p-5 space-y-3">
                  <h2 className="text-lg font-bold text-[#784B61] text-center">{isAr ? "لآلئ الوصول" : "The Pearls of Arrival"}</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {pearlItems.map((it) => (
                      <div key={it.l} className="rounded-2xl bg-[#F5E8DB]/80 border border-[#D8BA91]/60 p-3 text-center space-y-1">
                        <span className="inline-block w-3.5 h-3.5 rounded-full bg-gradient-to-br from-white via-[#F5E8DB] to-[#D8BA91] shadow" />
                        <p className="text-[10px] font-semibold text-[#B87D91]">{it.l}</p>
                        <p className="text-xs font-bold text-[#784B61]">{it.v}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* MECHANICAL GEAR COUNTDOWN */}
          {showReceptionParts && data.sections.showCountdown && (
            <section data-testid="sl-gear-countdown" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#EBC6CF]/55 border-2 border-[#D8BA91]/70 p-6 text-center space-y-4 shadow-lg">
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#784B61] font-bold">{isAr ? "عداد الصندوق الموسيقي" : "MECHANICAL COUNTDOWN"}</p>
                <h2 className="text-xl font-bold text-[#784B61]">{isAr ? "اقترب موعد لقائنا" : "Our melody draws near"}</h2>
                <div className="flex flex-wrap justify-center gap-3">
                  <MechanicalGearUnit value={days} label={isAr ? "أيام" : "Days"} spin={!reducedMotion} />
                  <MechanicalGearUnit value={hours} label={isAr ? "ساعات" : "Hours"} reverse spin={!reducedMotion} />
                  <MechanicalGearUnit value={minutes} label={isAr ? "دقائق" : "Mins"} spin={!reducedMotion} />
                  <MechanicalGearUnit value={seconds} label={isAr ? "ثوانٍ" : "Secs"} reverse spin={!reducedMotion} />
                </div>
                <p className="text-[11px] text-[#784B61]/85">{formattedDate} ({data.timezone})</p>
              </div>
            </section>
          )}

          {/* MINIATURE BALLET THEATRE GALLERY (05-ballet-theatre.webp, ZERO default baby photos!) */}
          {showAnnouncementParts && data.sections.showTheatre && !data.noPersonalPhotos && (
            <section data-testid="sl-ballet-theatre" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#FFF9F5] border-2 border-[#D8BA91]/70 overflow-hidden shadow-lg">
                <div className="p-4 flex items-center justify-between border-b border-[#EBC6CF]">
                  <h2 className="text-sm font-bold text-[#784B61]">{isAr ? "مسرح الباليه للذكريات" : "Miniature Ballet Theatre"}</h2>
                  <button type="button" onClick={() => setData((p) => ({ ...p, classicGallery: !p.classicGallery }))} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5E8DB] text-[10px] font-semibold">
                    <Grid2x2 className="w-3 h-3" /><span>{data.classicGallery ? (isAr ? "مسرح" : "Stage") : isAr ? "شبكة" : "Grid"}</span>
                  </button>
                </div>
                {data.photos.length === 0 ? (
                  <div className="relative h-56">
                    <img src={getScene("ballet")} alt={isAr ? "مسرح الباليه" : "Ballet theatre"} className="w-full h-full object-cover object-center" />
                    <div className="absolute inset-0 bg-[#784B61]/35 flex items-end justify-center pb-4">
                      <p className="px-3 py-1 rounded-full bg-[#FFF9F5]/90 text-[11px] font-semibold text-[#784B61]">
                        {isAr ? "أضيفي صور صغيرتكِ من زر التخصيص" : "Add personal photos via Customize"}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className={`p-4 grid gap-3 ${data.classicGallery ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
                    {data.photos.map((ph, idx) => (
                      <button
                        key={ph.id}
                        type="button"
                        onClick={() => { setActivePhotoIdx(idx); setLightboxPhoto(ph); }}
                        className={`relative overflow-hidden border-2 ${activePhotoIdx === idx ? "border-[#784B61]" : "border-[#D8BA91]"} ${data.classicGallery ? "rounded-2xl aspect-[4/3]" : "rounded-[50%] aspect-[4/5]"}`}
                      >
                        <img src={ph.src} alt={ph.caption} className="w-full h-full object-cover" />
                        <Maximize2 className="absolute top-3 end-3 w-4 h-4 text-white drop-shadow" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* THE LITTLE STAR RECEPTION (06-reception.webp) */}
          {showReceptionParts && data.sections.showReception && (
            <section data-testid="sl-reception" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="relative rounded-[2rem] overflow-hidden border border-[#D8BA91]/70 shadow-lg">
                <img src={getScene("reception")} alt={isAr ? "حفل استقبال المولودة" : "Swan reception hall"} className="w-full aspect-[4/5] object-cover object-center" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#784B61]/92 via-[#784B61]/65 to-transparent p-5 text-center text-[#FFF9F5] space-y-2">
                  <p className="text-2xl font-bold">{data.babyName}</p>
                  {visibleStations.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      {visibleStations.map((st) => (
                        <div key={st.id} className="rounded-full bg-[#FFF9F5]/90 text-[#784B61] px-3 py-1.5 text-[11px] font-semibold flex justify-between gap-2">
                          <span className="truncate">{st.title}</span>
                          <span className="tabular-nums text-[#B87D91]">{st.time}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* THE PEARL LETTER (07-pearl-letter.webp) */}
          {data.sections.showLetter && (
            <section data-testid="sl-pearl-letter" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="relative rounded-[2rem] overflow-hidden border border-[#D8BA91]/70 shadow-lg">
                <img src={getScene("letter")} alt={isAr ? "بطاقة الدعوة الرسمية" : "Pearl invitation card"} className="absolute inset-0 w-full h-full object-cover object-center" />
                <div className="relative z-10 py-14 px-8 sm:py-16 sm:px-14">
                  <div className="rounded-2xl bg-[#FFF9F5]/95 text-[#784B61] border border-[#D8BA91] p-5 sm:p-7 text-center space-y-2.5 break-words shadow-xl">
                    {data.guestName && <p className="text-xs font-semibold text-[#B87D91]">{data.guestName}</p>}
                    <p className="text-2xl sm:text-3xl font-bold">{data.babyName}</p>
                    <p className="text-xs leading-relaxed">{data.invitationText}</p>
                    <p className="text-xs font-semibold border-y border-[#EBC6CF] py-2">{formattedDate} · {data.venue}</p>
                    <p className="text-[11px] text-[#B87D91]">{data.parentsNames}</p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* THE RIBBON ROUTE */}
          {showReceptionParts && data.sections.showRoute && (
            <section data-testid="sl-ribbon-route" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#FFF9F5] border-2 border-[#EBC6CF] p-5 text-center space-y-3 shadow-lg">
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#B87D91] font-bold">{isAr ? "موقع المناسبة" : "THE RIBBON ROUTE"}</p>
                <p className="text-base font-bold text-[#784B61]">{data.venue}</p>
                <p className="text-xs text-[#B87D91]">{[data.address, data.city].filter(Boolean).join(" · ")}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <a href={safeMapHref} target="_blank" rel="noopener noreferrer" data-testid="sl-map-link" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#784B61] text-[#FFF9F5] text-xs font-bold">
                    <Navigation className="w-3.5 h-3.5" /><span>{isAr ? "فتح Google Maps" : "Open Map"}</span>
                  </a>
                  <button type="button" onClick={() => handleCopy([data.venue, data.address, data.city].filter(Boolean).join(" - "), "loc")} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F5E8DB] border border-[#D8BA91] text-xs font-semibold text-[#784B61]">
                    {copiedKey === "loc" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === "loc" ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ العنوان" : "Copy"}</span>
                  </button>
                  <AddToCalendar
                    title={`${isAr ? "استقبال" : "Reception"} ${data.babyName}`}
                    description={data.invitationText}
                    location={[data.venue, data.city].filter(Boolean).join(", ")}
                    startDateTime={data.eventDate}
                  />
                </div>
              </div>
            </section>
          )}

          {/* EXCLUSIVE — NECKLACE OF LOVE RSVP (1 pearl per confirmed guest, idempotent!) */}
          {showReceptionParts && data.sections.showNecklace && (
            <section data-testid="sl-necklace-rsvp" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-[#FFF9F5] border-2 border-[#D8BA91] p-6 space-y-4 shadow-lg">
                <div className="text-center space-y-1">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#B87D91] font-bold">{isAr ? "عقد المحبة" : "NECKLACE OF LOVE"}</p>
                  <h2 className="text-xl font-bold text-[#784B61]">{isAr ? "بحضوركم تكتمل لآلئ فرحتنا" : "Your presence completes our pearls"}</h2>
                </div>
                {/* Pearl Strand Preview */}
                <div className="flex items-center justify-center gap-2 py-2">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span key={i} className={`w-4 h-4 rounded-full border border-[#D8BA91] ${i === 2 && myPearlAdded ? "w-5 h-5 bg-gradient-to-br from-white via-[#EBC6CF] to-[#B87D91] shadow-md scale-110 transition-all" : "bg-gradient-to-br from-white to-[#F5E8DB]"}`} />
                  ))}
                </div>
                {rsvpState !== "idle" ? (
                  <div data-testid="sl-rsvp-confirmed" className="rounded-2xl bg-[#F5E8DB] border border-[#D8BA91] p-4 text-center space-y-2">
                    <CheckCircle2 className="w-7 h-7 text-[#784B61] mx-auto" />
                    <p className="text-sm font-bold text-[#784B61]">
                      {rsvpState === "saved_live"
                        ? myPearlAdded
                          ? isAr ? `أُضيفت لؤلؤتكِ إلى عقد المحبة يا ${rsvpGuestName}` : `Your pearl joined the necklace, ${rsvpGuestName}`
                          : isAr ? `شكراً لإبلاغنا يا ${rsvpGuestName}` : `Thank you for letting us know, ${rsvpGuestName}`
                        : isAr
                        ? `معاينة محلية: ${rsvpGuestName} (${myPearlAdded ? "لؤلؤة واحدة مضافة في المعاينة" : "اعتذار"}) — لا يتم الحفظ في الخادم`
                        : `Preview only: ${rsvpGuestName} (${myPearlAdded ? "1 pearl added locally" : "declined"})`}
                    </p>
                    <button type="button" onClick={() => setRsvpState("idle")} className="text-xs underline text-[#B87D91]">{isAr ? "تعديل الرد" : "Edit RSVP"}</button>
                  </div>
                ) : (
                  <form onSubmit={handleRsvpSubmit} className="space-y-3">
                    <input type="text" required value={rsvpGuestName} onChange={(e) => setRsvpGuestName(e.target.value)} data-testid="sl-rsvp-name" placeholder={isAr ? "اسم المدعو *" : "Guest name *"} className={inputClass} />
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => setRsvpChoice("CONFIRMED")} data-testid="sl-rsvp-yes" className={`py-2.5 rounded-xl border text-xs font-bold ${rsvpChoice === "CONFIRMED" ? "bg-[#784B61] text-[#FFF9F5] border-[#784B61]" : "bg-[#FFF9F5] border-[#D8BA91]"}`}>{isAr ? "أتشرف بالحضور" : "Attending"}</button>
                      <button type="button" onClick={() => setRsvpChoice("DECLINED")} data-testid="sl-rsvp-no" className={`py-2.5 rounded-xl border text-xs font-bold ${rsvpChoice === "DECLINED" ? "bg-[#B87D91] text-[#FFF9F5] border-[#B87D91]" : "bg-[#FFF9F5] border-[#D8BA91]"}`}>{isAr ? "أعتذر بلطف" : "Declining"}</button>
                    </div>
                    {rsvpChoice === "CONFIRMED" && maxCompanions > 0 && (
                      <div className="flex items-center justify-between text-xs px-2">
                        <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" /><span>{isAr ? `عدد المرافقين (حتى ${maxCompanions})` : `Companions (max ${maxCompanions})`}</span></span>
                        <select value={companions} onChange={(e) => setCompanions(Number(e.target.value))} className="rounded-lg border border-[#D8BA91] px-2 py-1 text-xs">
                          {Array.from({ length: maxCompanions + 1 }).map((_, n) => <option key={n} value={n}>{n}</option>)}
                        </select>
                      </div>
                    )}
                    <textarea rows={2} value={rsvpWish} onChange={(e) => setRsvpWish(e.target.value)} placeholder={isAr ? "رسالة تهنئة اختيارية" : "Optional note"} className={inputClass} />
                    {rsvpError && <p className="text-xs font-bold text-[#784B61]">{rsvpError}</p>}
                    <button type="submit" disabled={rsvpSubmitting || !rsvpChoice} data-testid="sl-rsvp-submit" className="w-full py-3 rounded-full bg-[#784B61] disabled:opacity-50 text-[#FFF9F5] text-xs font-bold">
                      {rsvpSubmitting ? (isAr ? "جارٍ الحفظ..." : "Saving...") : isAr ? "تأكيد وإضافة لؤلؤة" : "Confirm & Add Pearl"}
                    </button>
                  </form>
                )}
              </div>
            </section>
          )}

          {/* EXCLUSIVE — MEMORY FEATHER PNG EXPORT */}
          {data.sections.showFeather && data.allowGuestKeepsakeExport && (
            <section data-testid="sl-memory-feather" className={`${containerWidth} px-3 sm:px-4`}>
              <div className="rounded-[2rem] bg-gradient-to-br from-[#FFF9F5] via-[#F5E8DB] to-[#EBC6CF] border-2 border-[#D8BA91] p-6 text-center space-y-3 shadow-lg">
                <PorcelainSwanIcon className="w-10 h-8 mx-auto" />
                <h2 className="text-lg font-bold text-[#784B61]">{isAr ? "ريشة الذكرى (PNG)" : "The Memory Feather"}</h2>
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={() => exportMemoryFeather("square")} data-testid="sl-export-feather-btn" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#784B61] text-[#FFF9F5] text-xs font-bold">
                    <Download className="w-3.5 h-3.5" /><span>1080×1080 PNG</span>
                  </button>
                  <button type="button" onClick={() => exportMemoryFeather("story")} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B87D91] text-[#FFF9F5] text-xs font-bold">
                    <Download className="w-3.5 h-3.5" /><span>1080×1920 PNG</span>
                  </button>
                </div>
                {featherMsg && <p data-testid="sl-feather-status" className="text-xs font-bold text-[#784B61]">{featherMsg}</p>}
              </div>
            </section>
          )}

          {/* SCENE 08 — THE LAST NOTE FINALE (08-last-note.webp) */}
          <section data-testid="sl-last-note" className={`${containerWidth} px-3 sm:px-4`}>
            <div className="relative rounded-[2rem] overflow-hidden border-2 border-[#D8BA91] shadow-xl min-h-[400px] flex items-end">
              <img src={getScene("lastNote")} alt={isAr ? "آخر نغمة" : "The last note swan"} className="absolute inset-0 w-full h-full object-cover object-center" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#784B61]/90 via-[#784B61]/30 to-transparent" />
              {!reducedMotion &&
                FEATHERS.map((f, i) => (
                  <span key={i} className="absolute top-0 w-4 h-2 rounded-full bg-[#FFF9F5]/80 pointer-events-none" style={{ left: `${f.x}%`, animation: `slFeatherDrift ${f.dur}s linear ${f.d}s infinite` }} />
                ))}
              <div className="relative z-10 w-full p-7 text-center text-[#FFF9F5] space-y-2.5">
                <Heart className="w-5 h-5 mx-auto text-[#EBC6CF]" />
                <h2 className="text-2xl font-bold">{data.closingText}</h2>
                <p className="text-xs text-[#F5E8DB]">{isAr ? "شكراً لمشاركتنا فرحتنا" : "Thank you for celebrating with us"}</p>
                <p className="text-lg font-bold">{data.babyName}</p>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  <button type="button" onClick={() => setBoxClosing((b) => !b)} className="px-4 py-2 rounded-full bg-[#FFF9F5]/25 border border-[#FFF9F5]/50 text-xs font-semibold">
                    {boxClosing ? (isAr ? "إعادة فتح الصندوق" : "Reopen Box") : isAr ? "إغلاق الصندوق" : "Close Box"}
                  </button>
                  <button type="button" onClick={handleReplay} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFF9F5] text-[#784B61] text-xs font-bold">
                    <RotateCcw className="w-3.5 h-3.5" /><span>{isAr ? "إعادة المشاهدة" : "Replay"}</span>
                  </button>
                  <button type="button" onClick={handleShare} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D8BA91] text-[#784B61] text-xs font-bold">
                    <Share2 className="w-3.5 h-3.5" /><span>{copiedKey === "share" ? (isAr ? "تم النسخ" : "Copied") : isAr ? "مشاركة" : "Share"}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Lightbox */}
      {mounted && lightboxPhoto && createPortal(
        <div dir={dir} onClick={() => setLightboxPhoto(null)} className="fixed inset-0 z-[120] bg-black/88 flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="relative max-w-2xl w-full rounded-3xl overflow-hidden bg-[#FFF9F5] border-2 border-[#D8BA91]">
            <button type="button" onClick={() => setLightboxPhoto(null)} className="absolute top-3 end-3 p-2 rounded-full bg-[#784B61] text-white"><X className="w-4 h-4" /></button>
            <img src={lightboxPhoto.src} alt={lightboxPhoto.caption} className="w-full max-h-[78vh] object-contain" />
          </div>
        </div>,
        document.body
      )}

      {/* Customizer Drawer */}
      {mounted && drawerOpen && createPortal(
        <div dir={dir} data-testid="sl-customize-drawer" className="fixed inset-0 z-[110] flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md h-full bg-[#FFF9F5] text-[#784B61] border-s border-[#D8BA91] flex flex-col">
            <div className="p-4 border-b border-[#EBC6CF] flex items-center justify-between">
              <h3 className="text-sm font-bold">{isAr ? "تخصيص لحن البجعة" : "Customize Swan Lullaby"}</h3>
              <button type="button" onClick={() => setDrawerOpen(false)} data-testid="sl-close-drawer-btn" className="p-1.5 rounded-full bg-[#784B61] text-[#FFF9F5]"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-4 border-b border-[#EBC6CF] text-[11px] font-semibold">
              {[
                { id: "baby", ar: "المولودة", en: "Baby" },
                { id: "audio", ar: "الألحان والصوت", en: "Audio" },
                { id: "mode", ar: "الوضع", en: "Mode" },
                { id: "media", ar: "الصور", en: "Photos" },
              ].map((t) => (
                <button key={t.id} type="button" data-testid={`sl-tab-${t.id}`} onClick={() => setDrawerTab(t.id as typeof drawerTab)} className={`py-2.5 border-b-2 ${drawerTab === t.id ? "border-[#784B61] bg-[#EBC6CF]/40" : "border-transparent text-[#B87D91]"}`}>
                  {isAr ? t.ar : t.en}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              {drawerTab === "baby" && (
                <>
                  <input value={data.babyName} onChange={(e) => setData((p) => ({ ...p, babyName: e.target.value }))} placeholder={isAr ? "اسم المولودة" : "Baby name"} className={inputClass} />
                  <input value={data.parentsNames} onChange={(e) => setData((p) => ({ ...p, parentsNames: e.target.value }))} placeholder={isAr ? "أسماء الوالدين" : "Parents"} className={inputClass} />
                  <input type="date" value={data.birthDate} onChange={(e) => setData((p) => ({ ...p, birthDate: e.target.value }))} className={inputClass} />
                  <input type="time" value={data.birthTime} onChange={(e) => setData((p) => ({ ...p, birthTime: e.target.value }))} className={inputClass} />
                  <input value={data.birthWeight} onChange={(e) => setData((p) => ({ ...p, birthWeight: e.target.value }))} placeholder={isAr ? "الوزن" : "Weight"} className={inputClass} />
                  <input value={data.birthLength} onChange={(e) => setData((p) => ({ ...p, birthLength: e.target.value }))} placeholder={isAr ? "الطول" : "Length"} className={inputClass} />
                  <input value={data.birthCity} onChange={(e) => setData((p) => ({ ...p, birthCity: e.target.value }))} placeholder={isAr ? "مدينة الولادة" : "Birth city"} className={inputClass} />
                  <input value={data.venue} onChange={(e) => setData((p) => ({ ...p, venue: e.target.value }))} placeholder={isAr ? "قاعة الاستقبال" : "Venue"} className={inputClass} />
                  <select value={data.timezone} onChange={(e) => setData((p) => ({ ...p, timezone: e.target.value }))} className={inputClass}>
                    {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                  </select>
                </>
              )}
              {drawerTab === "audio" && (
                <>
                  <p className="font-bold">{isAr ? "صندوق الألحان الأصلي (Web Audio)" : "Original Melodies"}</p>
                  <select value={data.melody} onChange={(e) => setData((p) => ({ ...p, melody: e.target.value as SlMelodyId }))} className={inputClass}>
                    <option value="musicbox">{isAr ? "1. لحن صندوق موسيقي هادئ" : "1. Music Box"}</option>
                    <option value="piano">{isAr ? "2. لحن بيانو دافئ" : "2. Soft Piano"}</option>
                    <option value="lullaby">{isAr ? "3. لحن تهويدة رقيقة" : "3. Lullaby"}</option>
                    <option value="custom">{isAr ? "ملف صوتي مرفوع" : "Uploaded Audio"}</option>
                    <option value="none">{isAr ? "بدون موسيقى" : "No Music"}</option>
                  </select>
                  <label className="block">{isAr ? "مستوى الصوت" : "Volume"}<input type="range" min={0} max={1} step={0.05} value={data.musicVolume} onChange={(e) => setData((p) => ({ ...p, musicVolume: Number(e.target.value) }))} className="w-full accent-[#784B61]" /></label>
                  <label className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#F5E8DB] border border-[#D8BA91] font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /><span>{isAr ? "رفع لحن خاص (معاينة محلية)" : "Upload Custom Audio"}</span>
                    <input type="file" accept="audio/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setCustomAudioUrl(URL.createObjectURL(f)); setData((p) => ({ ...p, melody: "custom" })); } }} />
                  </label>
                  <div className="pt-3 border-t border-[#EBC6CF] space-y-2">
                    <p className="font-bold">{isAr ? "صوت أول حب (رسالة من الأم والأب)" : "Voice Notes (Mom & Dad)"}</p>
                    <select value={data.voicePrivacy} onChange={(e) => setData((p) => ({ ...p, voicePrivacy: e.target.value as SlVoicePrivacy }))} className={inputClass}>
                      <option value="parents_only">{isAr ? "خاصة بالوالدين فقط (الافتراضي)" : "Parents only (default)"}</option>
                      <option value="authorized_guests">{isAr ? "متاحة للمدعوين المصرح لهم" : "Authorized guests"}</option>
                      <option value="hidden">{isAr ? "إخفاء الرسالة بالكامل" : "Hidden"}</option>
                    </select>
                    {micError && <p className="p-2 rounded-xl bg-[#EBC6CF]/60 text-[11px] font-semibold">{micError}</p>}
                    {(["mom", "dad"] as const).map((who) => (
                      <div key={who} className="flex items-center gap-2">
                        <span className="font-bold flex-1">{who === "mom" ? (isAr ? "الأم" : "Mom") : isAr ? "الأب" : "Dad"}</span>
                        {recordingWho === who ? (
                          <button type="button" onClick={stopRecording} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#784B61] text-white text-[10px] font-bold">
                            <Square className="w-3 h-3" /><span>{isAr ? `إيقاف (${recordSeconds}s)` : `Stop (${recordSeconds}s)`}</span>
                          </button>
                        ) : (
                          <button type="button" onClick={() => startRecording(who)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#B87D91] text-white text-[10px] font-bold">
                            <Mic className="w-3 h-3" /><span>{isAr ? "تسجيل" : "Record"}</span>
                          </button>
                        )}
                        <label className="px-2.5 py-1.5 rounded-full bg-[#F5E8DB] border border-[#D8BA91] text-[10px] cursor-pointer">
                          {isAr ? "رفع" : "Upload"}
                          <input type="file" accept="audio/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { const u = URL.createObjectURL(f); if (who === "mom") setMomVoiceUrl(u); else setDadVoiceUrl(u); } }} />
                        </label>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {drawerTab === "mode" && (
                <>
                  {[
                    { id: "full", ar: "بشارة مولودة مع دعوة استقبال", en: "Full Mode" },
                    { id: "announcement_only", ar: "بشارة قدوم مولودة فقط", en: "Announcement Only" },
                    { id: "reception_only", ar: "دعوة حفل استقبال فقط", en: "Reception Only" },
                  ].map((m) => (
                    <button key={m.id} type="button" data-testid={`sl-mode-${m.id}`} onClick={() => setData((p) => ({ ...p, usageMode: m.id as SlUsageMode }))} className={`w-full text-start px-3 py-2.5 rounded-xl border font-semibold ${data.usageMode === m.id ? "bg-[#784B61] text-[#FFF9F5]" : "border-[#D8BA91]"}`}>
                      {isAr ? m.ar : m.en}
                    </button>
                  ))}
                  <label className="flex items-center gap-2"><input type="checkbox" checked={data.showBirthDetailsToGuests} onChange={(e) => setData((p) => ({ ...p, showBirthDetailsToGuests: e.target.checked }))} /><span>{isAr ? "إظهار تفاصيل الولادة للضيوف" : "Show birth details"}</span></label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={data.allowGuestKeepsakeExport} onChange={(e) => setData((p) => ({ ...p, allowGuestKeepsakeExport: e.target.checked }))} /><span>{isAr ? "السماح بتحميل ريشة الذكرى" : "Allow keepsake export"}</span></label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={data.noPersonalPhotos} onChange={(e) => setData((p) => ({ ...p, noPersonalPhotos: e.target.checked }))} /><span>{isAr ? "دعوة بدون صور شخصية" : "No personal photos"}</span></label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={data.hideVideo} onChange={(e) => setData((p) => ({ ...p, hideVideo: e.target.checked }))} /><span>{isAr ? "إخفاء الفيديو الافتتاحي" : "Hide intro video"}</span></label>
                  <div className="pt-2 border-t border-[#EBC6CF] space-y-2">
                    <div className="flex justify-between"><span className="font-bold">{isAr ? "برنامج الاستقبال" : "Program"}</span><button type="button" onClick={() => setData((p) => ({ ...p, stations: [...p.stations, { id: `st-${Date.now()}`, title: isAr ? "محطة جديدة" : "New", time: "21:00", visible: true }] }))} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#784B61] text-white text-[10px]"><Plus className="w-3 h-3" /><span>{isAr ? "إضافة" : "Add"}</span></button></div>
                    {data.stations.map((st, idx) => (
                      <div key={st.id} className="flex items-center gap-1">
                        <input value={st.title} onChange={(e) => setData((p) => ({ ...p, stations: p.stations.map((x) => x.id === st.id ? { ...x, title: e.target.value } : x) }))} className={`${inputClass} flex-1`} />
                        <button type="button" onClick={() => setData((p) => ({ ...p, stations: moveItem(p.stations, idx, -1) }))} className="p-1.5 rounded bg-[#EBC6CF]"><ArrowUp className="w-3 h-3" /></button>
                        <button type="button" onClick={() => setData((p) => ({ ...p, stations: p.stations.filter((x) => x.id !== st.id) }))} className="p-1.5 rounded bg-[#EBC6CF]"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {drawerTab === "media" && (
                <>
                  <label className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#784B61] text-[#FFF9F5] font-bold cursor-pointer">
                    <Upload className="w-4 h-4" /><span>{isAr ? "إضافة صورة لمسرح الباليه" : "Add Ballet Photo"}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAddPhoto(e.target.files?.[0])} />
                  </label>
                  {data.photos.map((ph, idx) => (
                    <div key={ph.id} className="flex items-center gap-2">
                      <img src={ph.src} alt="" className="w-9 h-9 rounded object-cover" />
                      <input value={ph.caption} onChange={(e) => setData((p) => ({ ...p, photos: p.photos.map((x) => x.id === ph.id ? { ...x, caption: e.target.value } : x) }))} className={`${inputClass} flex-1`} />
                      <button type="button" onClick={() => setData((p) => ({ ...p, photos: p.photos.map((x) => ({ ...x, isPrimary: x.id === ph.id })) }))} className="p-1.5 rounded bg-[#EBC6CF]"><Star className="w-3 h-3" /></button>
                      <button type="button" onClick={() => setData((p) => ({ ...p, photos: moveItem(p.photos, idx, -1) }))} className="p-1.5 rounded bg-[#EBC6CF]"><ArrowUp className="w-3 h-3" /></button>
                      <button type="button" onClick={() => setData((p) => ({ ...p, photos: p.photos.filter((x) => x.id !== ph.id) }))} className="p-1.5 rounded bg-[#EBC6CF]"><Trash2 className="w-3 h-3" /></button>
                    </div>
                  ))}
                  <p className="text-[10px] text-[#B87D91]">
                    {isAr ? "ملاحظة: التخزين الخادمي للتسجيلات الصوتية والفيديو غير مفعّل بعد على مستوى المنصة (/api/v1/uploads للصور فقط)." : "Server-side audio/video storage API is not yet implemented on the platform."}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
