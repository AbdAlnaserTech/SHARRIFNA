"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Play,
  Pause,
  Download,
  Film,
  Sparkles,
  Maximize2,
  CheckCircle2,
  Smartphone,
  Monitor,
  Square,
  Volume2,
  VolumeX,
  ImageDown,
  Share2,
  SlidersHorizontal,
  Music,
  Upload,
} from "lucide-react";
import { resolveOccasionBlessing, type ParticleMood } from "@sharrifna/shared";
import {
  CINEMA_THEME_BACKDROPS,
  CINEMA_THEMES_META,
  SOUNDTRACK_MOODS_META,
  createFestiveAudioTrack,
  isCoutureReelTheme,
  resolveCinemaBackdrop,
  getMoodColors,
  renderCinemaFrame,
  type CinemaSceneScript,
  type CinemaThemeId,
  type ReelParticle,
  type SoundtrackMood,
} from "./cinema-reel-renderer";

export interface VideoReelGeneratorProps {
  title: string;
  subtitle?: string;
  verse?: string;
  venue?: string;
  dateStr?: string;
  timeStr?: string;
  hostsText?: string;
  blessingText?: string;
  closingText?: string;
  etiquetteText?: string;
  particleMood?: ParticleMood;
  accentColor?: string;
  secondaryColor?: string;
  backgroundColor?: string;
  coverImageUrl?: string | null;
  occasionType?: string;
  brandLogoUrl?: string | null;
  defaultAspect?: "9:16" | "16:9" | "1:1";
  defaultCinemaTheme?: CinemaThemeId;
  defaultSoundtrack?: SoundtrackMood;
  onCinemaThemeChange?: (theme: CinemaThemeId) => void;
  onSoundtrackChange?: (mood: SoundtrackMood) => void;
  locale?: "ar" | "en";
  onVideoReady?: (blobUrl: string) => void;
  compact?: boolean;
}

function createManagedAudioStream(
  mood: SoundtrackMood = "ROMANTIC_HARP",
  durationSec = 14,
  previewOnSpeakers = false
): {
  stream: MediaStream | null;
  stop: () => void;
} {
  try {
    const AudioCtx =
      typeof window !== "undefined"
        ? window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        : undefined;
    if (!AudioCtx) return { stream: null, stop: () => {} };

    const audioCtx = new AudioCtx();
    const destination = audioCtx.createMediaStreamDestination();
    return createFestiveAudioTrack(mood, durationSec, {
      audioCtx,
      destination,
      previewOnSpeakers,
    });
  } catch {
    return { stream: null, stop: () => {} };
  }
}

function inferReelOccasion(params: {
  occasionType?: string;
  subtitle?: string;
  title?: string;
  verse?: string;
  particleMood?: ParticleMood;
}): string {
  if (params.occasionType) return params.occasionType;
  const hay = `${params.subtitle || ""} ${params.title || ""} ${params.verse || ""}`.toLowerCase();
  if (/(grad|تخرج|تفوق|خريج)/.test(hay)) return "GRADUATION";
  if (/(conf|corp|business|summit|مؤتمر|شرك|أعمال|ملتقى)/.test(hay)) return "CONFERENCE";
  if (/(eid|celebrat|general_gala|saffron|عيد|احتفال|بهجة)/.test(hay)) return "CELEBRATION";
  if (/(kid|newborn|child|anime|طفل|أطفال|اولاد|أولاد|مولود|بشارة)/.test(hay)) return "KIDS";
  if (/(birth|ميلاد)/.test(hay)) return "BIRTHDAY";
  if (/(engag|خطوب|ملك)/.test(hay)) return "ENGAGEMENT";
  if (params.particleMood === "GOLD_CONFETTI") return "GRADUATION";
  if (params.particleMood === "FIREWORKS_SPARKS") return "BIRTHDAY";
  if (params.particleMood === "FLOATING_BALLOONS") return "KIDS";
  if (params.particleMood === "GOLD_DUST") return "ENGAGEMENT";
  return "WEDDING";
}

export function VideoReelGenerator({
  title,
  subtitle = "",
  verse = "",
  venue = "",
  dateStr = "",
  timeStr = "",
  hostsText = "",
  blessingText = "",
  closingText = "",
  etiquetteText = "",
  particleMood = "GOLD_DUST",
  accentColor = "#BC9368",
  secondaryColor = "#1B1510",
  backgroundColor = "#0C0A0A",
  coverImageUrl = null,
  occasionType,
  brandLogoUrl = null,
  defaultAspect = "9:16",
  defaultCinemaTheme,
  defaultSoundtrack = "ROMANTIC_HARP",
  onCinemaThemeChange,
  onSoundtrackChange,
  locale = "ar",
  onVideoReady,
  compact = false,
}: VideoReelGeneratorProps) {
  const isAr = locale === "ar";
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const particlesRef = useRef<ReelParticle[]>([]);
  const backdropImageRef = useRef<HTMLImageElement | null>(null);
  const recordedBlobRef = useRef<Blob | null>(null);
  const audioPreviewRef = useRef<{ stop: () => void; timerId?: ReturnType<typeof setTimeout> } | null>(null);

  const resolvedDefaultCinemaTheme: CinemaThemeId =
    defaultCinemaTheme ||
    (particleMood === "FIREWORKS_SPARKS" || particleMood === "GOLD_CONFETTI"
      ? "ROYAL_FIREWORKS"
      : particleMood === "ROSE_PETALS"
      ? "HAND_IN_HAND"
      : "PRINCESS_PALACE");

  const [aspect, setAspect] = useState<"9:16" | "16:9" | "1:1">(defaultAspect);
  const [reelStyle, setReelStyle] = useState<"storyboard" | "classic">("storyboard");
  const [cinemaTheme, setCinemaTheme] = useState<CinemaThemeId>(resolvedDefaultCinemaTheme);
  const [soundtrackMood, setSoundtrackMood] = useState<SoundtrackMood>(defaultSoundtrack);
  const [durationSec, setDurationSec] = useState<10 | 14 | 20>(() =>
    isCoutureReelTheme(resolvedDefaultCinemaTheme) ? 20 : 14
  );
  const [phoneMockupMode, setPhoneMockupMode] = useState<boolean>(true);
  const [includeAudio, setIncludeAudio] = useState(true);
  const [isPreviewingAudio, setIsPreviewingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordedExt, setRecordedExt] = useState<"mp4" | "webm">("webm");
  const [recordNotice, setRecordNotice] = useState<string | null>(null);
  const [progressRatio, setProgressRatio] = useState(0);
  const [showScriptEditor, setShowScriptEditor] = useState(false);
  const [showDirectorOptions, setShowDirectorOptions] = useState(false);
  const [customPhotoDataUrl, setCustomPhotoDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (defaultCinemaTheme) {
      setCinemaTheme(defaultCinemaTheme);
      if (isCoutureReelTheme(defaultCinemaTheme)) {
        setDurationSec(20);
      }
    }
  }, [defaultCinemaTheme]);

  useEffect(() => {
    if (defaultSoundtrack) {
      setSoundtrackMood(defaultSoundtrack);
    }
  }, [defaultSoundtrack]);

  const stopAudioPreview = useCallback(() => {
    if (audioPreviewRef.current) {
      if (audioPreviewRef.current.timerId) {
        clearTimeout(audioPreviewRef.current.timerId);
      }
      audioPreviewRef.current.stop();
      audioPreviewRef.current = null;
    }
    setIsPreviewingAudio(false);
  }, []);

  useEffect(() => {
    return () => {
      stopAudioPreview();
    };
  }, [stopAudioPreview]);

  const inferredOccasion = inferReelOccasion({ occasionType, subtitle, title, verse, particleMood });
  const occasionBlessing = resolveOccasionBlessing(inferredOccasion);
  const defaultBlessingText = isAr ? occasionBlessing.subShortAr : occasionBlessing.quoteEn;
  const defaultHostsText =
    occasionBlessing.category === "conference"
      ? isAr
        ? "تتشرف الجهة المنظمة بدعوتكم لحضور هذا الملتقى"
        : "You are cordially invited to attend"
      : occasionBlessing.category === "graduation"
      ? isAr
        ? "بكل فخر واعتزاز ندعوكم لمشاركتنا حفل التخرّج"
        : "With immense pride, join us to celebrate graduation"
      : occasionBlessing.category === "eid"
      ? isAr
        ? "يسعدنا مشاركتكم أفراح العيد ولقاء الأحبة"
        : "With warm hearts, join our festive celebration"
      : occasionBlessing.category === "birthday"
      ? isAr
        ? "يسعدنا مشاركتكم أجمل اللحظات الاحتفالية"
        : "Join us for a joyful celebration"
      : isAr
      ? "تتشرف العائلتان بدعوتكم لحضور هذه المناسبة السعيدة"
      : "Together with our beloved families";
  const defaultClosingText =
    occasionBlessing.category === "conference"
      ? isAr
        ? "تشريفكم يثري حوارات هذا الملتقى ويثمر نجاحه"
        : "Your presence enriches our summit"
      : occasionBlessing.category === "graduation"
      ? isAr
        ? "دام تفوقكم وعلت همتكم في أعلى المراتب"
        : "Wishing you continued excellence"
      : occasionBlessing.isMarriage
      ? isAr
        ? "وبحضوركم يتم لنا الفرح والسرور"
        : "With Your Presence, Our Joy Is Complete"
      : isAr
      ? "حضوركم يزيد فرحتنا نوراً وبهاءً"
      : "Your presence makes our celebration complete";

  // Live Editable Cinema Scene Script synced cleanly with external AI/prop updates
  const [script, setScript] = useState<CinemaSceneScript>(() => ({
    blessingText: blessingText || defaultBlessingText,
    hostsText: hostsText || defaultHostsText,
    title: title || (isAr ? "دعوة فاخرة" : "Royal Celebration"),
    subtitle: subtitle || "",
    verse: verse || "",
    dateStr: dateStr || (isAr ? "الجمعة ٢٥ ديسمبر ٢٠٢٦" : "Friday, December 25, 2026"),
    timeStr: timeStr || (isAr ? "الساعة ٧:٣٠ مساءً" : "7:30 PM"),
    venue: venue || (isAr ? "قاعة الاحتفالات الكبرى — الرياض" : "The Grand Ballroom"),
    closingText: closingText || defaultClosingText,
    etiquetteText: etiquetteText || "",
  }));

  useEffect(() => {
    setScript((prev) => ({
      ...prev,
      blessingText: blessingText || defaultBlessingText,
      hostsText: hostsText || defaultHostsText,
      title: title || prev.title,
      subtitle: subtitle ?? prev.subtitle,
      verse: verse ?? prev.verse,
      dateStr: dateStr || prev.dateStr,
      timeStr: timeStr || prev.timeStr,
      venue: venue || prev.venue,
      closingText: closingText || defaultClosingText,
      etiquetteText: etiquetteText ?? prev.etiquetteText,
    }));
  }, [
    title,
    subtitle,
    verse,
    venue,
    dateStr,
    timeStr,
    hostsText,
    blessingText,
    closingText,
    etiquetteText,
    defaultBlessingText,
    defaultHostsText,
    defaultClosingText,
  ]);

  const startTimeRef = useRef<number>(Date.now());
  const loopDurationMs = durationSec * 1000;

  // Canvas dimensions optimized for Reels (9:16), Square IG/WhatsApp Feed (1:1), and Wide (16:9)
  const width = aspect === "9:16" ? 540 : aspect === "1:1" ? 720 : 800;
  const height = aspect === "9:16" ? 960 : aspect === "1:1" ? 720 : 450;

  // Preload cinema backdrop image
  useEffect(() => {
    const targetSrc =
      cinemaTheme === "CUSTOM_PHOTO" || cinemaTheme === "ANIME_STORY_ART"
        ? customPhotoDataUrl ||
          coverImageUrl ||
          resolveCinemaBackdrop(cinemaTheme) ||
          CINEMA_THEME_BACKDROPS[cinemaTheme] ||
          CINEMA_THEME_BACKDROPS.PRINCESS_PALACE
        : resolveCinemaBackdrop(cinemaTheme) || CINEMA_THEME_BACKDROPS[cinemaTheme] || coverImageUrl;

    if (!targetSrc) {
      backdropImageRef.current = null;
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      backdropImageRef.current = img;
    };
    img.onerror = () => {
      backdropImageRef.current = null;
    };
    img.src = targetSrc;
  }, [cinemaTheme, coverImageUrl, customPhotoDataUrl]);

  // Initialize particle pool whenever mood or dimensions change
  useEffect(() => {
    const palette = getMoodColors(particleMood, accentColor);
    const count = particleMood === "FLOATING_BALLOONS" ? 18 : particleMood === "FIREWORKS_SPARKS" ? 64 : 52;
    const pool: ReelParticle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx:
        particleMood === "ROSE_PETALS" || particleMood === "GOLD_CONFETTI"
          ? (Math.random() - 0.5) * 1.4
          : particleMood === "FIREWORKS_SPARKS"
          ? Math.cos((idx / count) * Math.PI * 2) * (1.2 + Math.random() * 2.5)
          : (Math.random() - 0.5) * 0.7,
      vy:
        particleMood === "FLOATING_BALLOONS"
          ? -(0.6 + Math.random() * 1.1)
          : particleMood === "ROSE_PETALS" || particleMood === "GOLD_CONFETTI"
          ? 0.9 + Math.random() * 1.3
          : particleMood === "FIREWORKS_SPARKS"
          ? Math.sin((idx / count) * Math.PI * 2) * (1.2 + Math.random() * 2.5)
          : -(0.3 + Math.random() * 0.8),
      size:
        particleMood === "FLOATING_BALLOONS"
          ? 16 + Math.random() * 18
          : particleMood === "GOLD_CONFETTI" || particleMood === "ROSE_PETALS"
          ? 6 + Math.random() * 8
          : 2.5 + Math.random() * 4.5,
      alpha: 0.35 + Math.random() * 0.65,
      color: palette[idx % palette.length] || accentColor,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.08,
      phase: Math.random() * Math.PI * 2,
    }));
    particlesRef.current = pool;
  }, [particleMood, accentColor, width, height]);

  const drawFrame = useCallback(
    (elapsedMs: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const t = (elapsedMs % loopDurationMs) / loopDurationMs;
      setProgressRatio(t);

      renderCinemaFrame({
        ctx,
        width,
        height,
        aspect,
        elapsedMs,
        loopDurationMs,
        reelStyle,
        cinemaTheme,
        particleMood,
        accentColor,
        secondaryColor,
        backgroundColor,
        locale,
        script,
        particles: particlesRef.current,
        backdropImg: backdropImageRef.current,
        phoneMockupMode,
      });
    },
    [
      accentColor,
      aspect,
      backgroundColor,
      cinemaTheme,
      height,
      locale,
      loopDurationMs,
      particleMood,
      phoneMockupMode,
      reelStyle,
      script,
      secondaryColor,
      width,
    ]
  );

  // Continuous playback loop
  useEffect(() => {
    if (!isPlaying && !isRecording) {
      drawFrame(Date.now() - startTimeRef.current);
      return;
    }

    let running = true;
    const render = () => {
      if (!running) return;
      drawFrame(Date.now() - startTimeRef.current);
      rafRef.current = requestAnimationFrame(render);
    };
    rafRef.current = requestAnimationFrame(render);

    return () => {
      running = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [drawFrame, isPlaying, isRecording]);

  const jumpToScene = (ratio: number) => {
    startTimeRef.current = Date.now() - Math.round(ratio * loopDurationMs);
    drawFrame(Date.now() - startTimeRef.current);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomPhotoDataUrl(reader.result);
        handleSelectCinemaTheme("CUSTOM_PHOTO");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateAndDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecording) return;

    setRecordNotice(null);

    const hasCaptureStream =
      typeof (canvas as unknown as { captureStream?: (fps?: number) => MediaStream }).captureStream === "function";
    const hasMediaRecorder = typeof window !== "undefined" && typeof window.MediaRecorder !== "undefined";

    if (!hasCaptureStream || !hasMediaRecorder) {
      const posterUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = posterUrl;
      a.download = `INVAILIX-Invitation-${Date.now()}.png`;
      a.click();
      setRecordNotice(
        isAr
          ? "تم حفظ بطاقة الدعوة فائقة الجودة (المتصفح الحالي لا يدعم تسجيل الفيديو المباشر)."
          : "Saved HD invitation poster (direct video capture unavailable in this engine)."
      );
      return;
    }

    let audioBundle: { stream: MediaStream | null; stop: () => void } = { stream: null, stop: () => {} };

    try {
      stopAudioPreview();
      setIsRecording(true);
      setIsPlaying(true);
      setRecordProgress(0);
      startTimeRef.current = Date.now();

      const canvasStream = (canvas as unknown as { captureStream: (fps?: number) => MediaStream }).captureStream(30);
      audioBundle = includeAudio ? createManagedAudioStream(soundtrackMood, durationSec, false) : { stream: null, stop: () => {} };

      const combinedTracks = [
        ...canvasStream.getVideoTracks(),
        ...(audioBundle.stream ? audioBundle.stream.getAudioTracks() : []),
      ];
      const stream = new MediaStream(combinedTracks);

      // Prefer MP4 for native WhatsApp/iOS/Android compatibility when supported by Chrome/Edge/Safari, cleanly falling back to WebM
      const mimeTypes = audioBundle.stream
        ? [
            "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
            "video/mp4",
            "video/webm;codecs=vp9,opus",
            "video/webm;codecs=vp8,opus",
            "video/webm",
          ]
        : ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];

      const supportedMime = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || "";
      const isMp4 = supportedMime.includes("mp4");
      const ext: "mp4" | "webm" = isMp4 ? "mp4" : "webm";

      const recorder = new MediaRecorder(stream, {
        ...(supportedMime ? { mimeType: supportedMime } : {}),
        videoBitsPerSecond: 4_500_000,
      });
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        audioBundle.stop();
        const blob = new Blob(chunks, { type: supportedMime || (isMp4 ? "video/mp4" : "video/webm") });
        recordedBlobRef.current = blob;
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        setRecordedExt(ext);
        setIsRecording(false);
        setRecordProgress(100);
        onVideoReady?.(url);

        const a = document.createElement("a");
        a.href = url;
        a.download = `INVAILIX-Cinema-Reel-${Date.now()}.${ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();

        setRecordNotice(
          isAr
            ? `تم توليد المقطع السينمائي الكامل (${durationSec} ثانية · ${ext.toUpperCase()}) مع الصوت وجاهز للنشر على واتساب وستوري!`
            : `Full ${durationSec}s Cinema Invitation Video (${ext.toUpperCase()}) rendered & downloaded!`
        );
      };

      recorder.start(250);

      const totalMs = loopDurationMs;
      const startAt = Date.now();
      const timer = setInterval(() => {
        const pct = Math.min(98, Math.round(((Date.now() - startAt) / totalMs) * 100));
        setRecordProgress(pct);
      }, 150);

      setTimeout(() => {
        clearInterval(timer);
        if (recorder.state !== "inactive") {
          recorder.stop();
        }
      }, totalMs);
    } catch {
      audioBundle.stop();
      setIsRecording(false);
      setRecordNotice(
        isAr
          ? "تعذر تسجيل الفيديو من المتصفح حالياً، يمكنك الاستمتاع بالمعاينة التفاعلية المباشرة."
          : "Could not encode video in this browser right now; enjoy the live interactive canvas."
      );
    }
  };

  const handleDownloadPosterPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawFrame(Date.now() - startTimeRef.current);
    const pngUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = `INVAILIX-Card-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setRecordNotice(
      isAr
        ? "تم حفظ بطاقة الدعوة كصورة عالية الدقة PNG بنجاح!"
        : "High-resolution PNG invitation card saved!"
    );
  };

  const handleShareInvite = async () => {
    const shareTitle = script.title || "دعوة مناسبة عبر إنفايليكس";
    const shareText = [script.title, script.subtitle, script.dateStr, script.venue].filter(Boolean).join(" — ");

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        if (recordedBlobRef.current && typeof File !== "undefined") {
          const videoFile = new File(
            [recordedBlobRef.current],
            `invailix-cinema-reel.${recordedExt}`,
            { type: recordedBlobRef.current.type || (recordedExt === "mp4" ? "video/mp4" : "video/webm") }
          );
          if (typeof navigator.canShare === "function" && navigator.canShare({ files: [videoFile] })) {
            await navigator.share({ title: shareTitle, text: shareText, files: [videoFile] });
            return;
          }
        }
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: typeof window !== "undefined" ? window.location.href : undefined,
        });
        return;
      }
    } catch {
      // Fallback smoothly to WhatsApp URL
    }

    if (typeof window !== "undefined") {
      const waText = `${shareText}\n${window.location.href}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(waText)}`, "_blank", "noopener,noreferrer");
    }
  };

  const cycleAspect = () => {
    setAspect((prev) => (prev === "9:16" ? "1:1" : prev === "1:1" ? "16:9" : "9:16"));
  };

  const handleSelectCinemaTheme = (id: CinemaThemeId) => {
    setCinemaTheme(id);
    if (isCoutureReelTheme(id)) {
      setDurationSec(20);
    }
    onCinemaThemeChange?.(id);
  };

  const handleSelectSoundtrack = (id: SoundtrackMood) => {
    setSoundtrackMood(id);
    onSoundtrackChange?.(id);
    if (isPreviewingAudio) {
      stopAudioPreview();
    }
  };

  const handleToggleAudioPreview = () => {
    if (isPreviewingAudio) {
      stopAudioPreview();
      return;
    }
    const preview = createManagedAudioStream(soundtrackMood, 5, true);
    if (!preview.stream) return;
    const timerId = setTimeout(() => {
      stopAudioPreview();
    }, 4800);
    audioPreviewRef.current = { stop: preview.stop, timerId };
    setIsPreviewingAudio(true);
  };

  const activeThemeMeta =
    CINEMA_THEMES_META.find((item) => item.id === cinemaTheme) ?? CINEMA_THEMES_META[0];

  return (
    <div
      data-testid="cinema-video-studio"
      className="w-full rounded-2xl border border-[#BC9368]/35 bg-[#121110]/95 p-4 sm:p-5 shadow-2xl space-y-4"
    >
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {brandLogoUrl ? (
            <div
              data-testid="reel-studio-brand-logo"
              className="w-9 h-9 rounded-xl bg-black/60 border border-[#BC9368]/45 p-1 flex items-center justify-center shrink-0 overflow-hidden"
            >
              <img src={brandLogoUrl} alt={title} className="w-full h-full object-contain" />
            </div>
          ) : (
            <div className="w-9 h-9 rounded-xl bg-[#BC9368]/15 border border-[#BC9368]/40 flex items-center justify-center text-[#D5B490] shrink-0">
              <Film className="w-4 h-4" />
            </div>
          )}
          <div>
            <h4 className="text-sm font-bold text-[#F5EFEA]">
              {isAr ? "استوديو إخراج فيديو الدعوة السينمائي (Cinema Studio)" : "INVAILIX Pro Cinema Reel Studio"}
            </h4>
            <p className="text-[11px] text-[#D4D0CD]/75">
              {isAr
                ? `إخراج سينمائي من ٣ مشاهد (${durationSec} ثانية) مع خط عربي وزجاج معشّق وموسيقى`
                : `3-Act ${durationSec}s motion cinema invitation with calligraphy, soundtrack & HD export`}
            </p>
          </div>
        </div>

        {/* Primary Quick Actions: Play/Pause + Director Advanced Drawer Toggle */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#BC9368]/50 bg-[#BC9368]/15 text-[11px] font-bold text-[#EAD8BE] hover:bg-[#BC9368]/25 transition cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? (isAr ? "إيقاف" : "Pause") : (isAr ? "تشغيل" : "Play")}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDirectorOptions((o) => !o)}
            data-testid="director-advanced-toggle"
            className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
              showDirectorOptions
                ? "border-[#BC9368] bg-[#BC9368] text-[#0C0A0A]"
                : "border-[#5A5759]/50 bg-[#1B1B1B] text-[#E5E0DB] hover:border-[#BC9368]"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{isAr ? "تخصيص متقدم للمخرج" : "Director Options"}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Advanced Director Options Drawer */}
      {showDirectorOptions && (
        <div
          data-testid="director-advanced-panel"
          className="rounded-xl border border-[#BC9368]/30 bg-[#181512] p-3 flex flex-wrap items-center gap-2 animate-fadeIn"
        >
          <button
            type="button"
            onClick={() => setReelStyle(reelStyle === "storyboard" ? "classic" : "storyboard")}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#BC9368]/45 bg-[#1B1B1B] text-[11px] font-semibold text-[#E4D3C4] hover:border-[#BC9368] transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
            <span>
              {reelStyle === "storyboard"
                ? isAr
                  ? "٣ مشاهد · لؤلؤي"
                  : "3-Act Pearl"
                : isAr
                ? "مشهد واحد"
                : "Classic Slide"}
            </span>
          </button>

          <button
            type="button"
            onClick={cycleAspect}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#5A5759]/50 bg-[#1B1B1B] text-[11px] font-semibold text-[#E5E0DB] hover:border-[#BC9368] transition cursor-pointer"
          >
            {aspect === "9:16" ? (
              <Smartphone className="w-3.5 h-3.5 text-[#BC9368]" />
            ) : aspect === "1:1" ? (
              <Square className="w-3.5 h-3.5 text-[#BC9368]" />
            ) : (
              <Monitor className="w-3.5 h-3.5 text-[#BC9368]" />
            )}
            <span>{aspect === "9:16" ? "9:16 Reels" : aspect === "1:1" ? "1:1 Square" : "16:9 Wide"}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setDurationSec((d) => (d === 20 ? 14 : d === 14 ? 10 : 20))
            }
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#5A5759]/50 bg-[#1B1B1B] text-[11px] font-semibold text-[#D5B490] hover:border-[#BC9368] transition cursor-pointer"
          >
            <span>{durationSec}s</span>
          </button>

          <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-dashed border-[#BC9368]/50 bg-[#1A1816] text-[#D5B490] hover:border-[#BC9368] cursor-pointer">
            <Upload className="w-3 h-3" />
            <span>{isAr ? "خلفية خاصة" : "Custom Photo"}</span>
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
          </label>

          <button
            type="button"
            onClick={() => setShowScriptEditor((s) => !s)}
            data-testid="toggle-reel-script-editor"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
              showScriptEditor
                ? "border-[#BC9368] bg-[#BC9368] text-[#0C0A0A]"
                : "border-[#5A5759]/50 bg-[#1B1B1B] text-[#E5E0DB] hover:border-[#BC9368]"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{isAr ? "تعديل سطور الفصول" : "Edit Script Lines"}</span>
          </button>
        </div>
      )}

      {/* Essential Cinema Scene Presets & Soundtrack Mood */}
      <div className="space-y-2 pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {CINEMA_THEMES_META.map((theme) => {
            const active = cinemaTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                data-testid={`cinema-theme-${theme.id}`}
                onClick={() => handleSelectCinemaTheme(theme.id)}
                className={`min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                  active
                    ? "bg-[#BC9368] text-[#0C0A0A] border-[#FDE68A] shadow-[0_2px_12px_rgba(188,147,104,0.3)]"
                    : "bg-[#1A1816] text-[#D4D0CD] border-white/10 hover:border-[#BC9368]/50 hover:text-white"
                }`}
              >
                <span>{isAr ? theme.labelAr : theme.labelEn}</span>
              </button>
            );
          })}
          {cinemaTheme === "CUSTOM_PHOTO" && (
            <span
              data-testid="cinema-theme-CUSTOM_PHOTO"
              className="min-h-[34px] inline-flex items-center px-3 py-1.5 rounded-full text-[11px] font-bold border bg-[#BC9368] text-[#0C0A0A] border-[#FDE68A]"
            >
              {isAr ? "خلفية خاصة" : "Custom Photo"}
            </span>
          )}
        </div>

        {/* Music Soundtrack Mood Selector + Couture iPhone Frame Switch */}
        <div className="flex flex-wrap items-center gap-1.5">
          {isCoutureReelTheme(cinemaTheme) && (
            <button
              type="button"
              data-testid="toggle-phone-mockup-mode"
              onClick={() => setPhoneMockupMode((prev) => !prev)}
              className={`min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition cursor-pointer ${
                phoneMockupMode
                  ? "border-[#FDE68A]/70 bg-[#BC9368]/20 text-[#FDE68A]"
                  : "border-[#5A5759]/45 bg-[#1B1B1B] text-[#D4D0CD]"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-[#BC9368]" />
              <span>
                {phoneMockupMode
                  ? isAr
                    ? "إطار آيفون ريلز (مفعّل)"
                    : "iPhone Reel Frame"
                  : isAr
                  ? "ملء الشاشة بالكامل"
                  : "Full Screen"}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (includeAudio && isPreviewingAudio) stopAudioPreview();
              setIncludeAudio((a) => !a);
            }}
            className={`min-h-[32px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
              includeAudio
                ? "border-[#BC9368]/60 bg-[#BC9368]/15 text-[#F4E8DB]"
                : "border-[#5A5759]/40 bg-[#1B1B1B] text-[#A9A4A6]"
            }`}
          >
            {includeAudio ? <Volume2 className="w-3.5 h-3.5 text-[#BC9368]" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{includeAudio ? (isAr ? "موسيقى مفعّلة" : "Audio On") : (isAr ? "صامت" : "Muted")}</span>
          </button>

          {includeAudio &&
            SOUNDTRACK_MOODS_META.map((st) => (
              <button
                key={st.id}
                type="button"
                data-testid={`soundtrack-mood-${st.id}`}
                onClick={() => handleSelectSoundtrack(st.id)}
                className={`min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition cursor-pointer ${
                  soundtrackMood === st.id
                    ? "border-[#D5B490] bg-[#29221A] text-[#FDE68A]"
                    : "border-white/10 bg-[#161412] text-[#A8A29E] hover:text-white"
                }`}
              >
                <Music className="w-3 h-3" />
                <span>{isAr ? st.labelAr : st.labelEn}</span>
              </button>
            ))}

          {includeAudio && (
            <button
              type="button"
              data-testid="preview-soundtrack-btn"
              onClick={handleToggleAudioPreview}
              className={`min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                isPreviewingAudio
                  ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-300"
                  : "border-[#BC9368]/35 bg-[#1B1814] text-[#E4D3C4] hover:border-[#BC9368]"
              }`}
            >
              {isPreviewingAudio ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{isPreviewingAudio ? (isAr ? "إيقاف الصوت" : "Stop Preview") : (isAr ? "سماع العينة" : "Hear Sample")}</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Editable Script Drawer */}
      {showScriptEditor && (
        <div
          data-testid="reel-script-editor-panel"
          className="rounded-xl border border-[#BC9368]/35 bg-[#181512] p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs"
        >
          <div>
            <label className="text-[10px] font-bold text-[#D5B490] block mb-1">
              {isAr ? "الافتتاحية والبسملة:" : "Opening Blessing:"}
            </label>
            <input
              type="text"
              value={script.blessingText}
              onChange={(e) => setScript((s) => ({ ...s, blessingText: e.target.value }))}
              className="w-full rounded-lg bg-[#0C0A0A] border border-white/15 px-2.5 py-1.5 text-white text-xs"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-[#D5B490] block mb-1">
              {isAr ? "الداعون (تتشرف عائلتا...):" : "Hosts / Families Line:"}
            </label>
            <input
              type="text"
              value={script.hostsText}
              onChange={(e) => setScript((s) => ({ ...s, hostsText: e.target.value }))}
              className="w-full rounded-lg bg-[#0C0A0A] border border-white/15 px-2.5 py-1.5 text-white text-xs"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-[#D5B490] block mb-1">
              {isAr ? "أسماء أصحاب المناسبة (بخط كبير):" : "Spotlight Couple / Honoree:"}
            </label>
            <input
              type="text"
              value={script.title}
              onChange={(e) => setScript((s) => ({ ...s, title: e.target.value }))}
              className="w-full rounded-lg bg-[#0C0A0A] border border-white/15 px-2.5 py-1.5 text-white text-xs"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-[#D5B490] block mb-1">
              {isAr ? "التاريخ والوقت:" : "Date & Time:"}
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={script.dateStr}
                onChange={(e) => setScript((s) => ({ ...s, dateStr: e.target.value }))}
                className="flex-1 rounded-lg bg-[#0C0A0A] border border-white/15 px-2 py-1.5 text-white text-xs min-w-0"
              />
              <input
                type="text"
                value={script.timeStr}
                onChange={(e) => setScript((s) => ({ ...s, timeStr: e.target.value }))}
                className="w-28 rounded-lg bg-[#0C0A0A] border border-white/15 px-2 py-1.5 text-white text-xs"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold text-[#D5B490] block mb-1">
              {isAr ? "اسم القاعة / المكان:" : "Venue Name:"}
            </label>
            <input
              type="text"
              value={script.venue}
              onChange={(e) => setScript((s) => ({ ...s, venue: e.target.value }))}
              className="w-full rounded-lg bg-[#0C0A0A] border border-white/15 px-2.5 py-1.5 text-white text-xs"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-[#D5B490] block mb-1">
              {isAr ? "ملاحظة التنظيم (مثل نرجو عدم اصطحاب الأطفال):" : "Etiquette Note:"}
            </label>
            <input
              type="text"
              value={script.etiquetteText}
              onChange={(e) => setScript((s) => ({ ...s, etiquetteText: e.target.value }))}
              placeholder={isAr ? "مثال: نرجو عدم اصطحاب الأطفال" : "e.g. Adults-only celebration"}
              className="w-full rounded-lg bg-[#0C0A0A] border border-white/15 px-2.5 py-1.5 text-white text-xs"
            />
          </div>
        </div>
      )}

      {/* Live Canvas Cinema Stage */}
      <div className="relative flex flex-col items-center justify-center rounded-2xl bg-[#070606] border border-white/10 p-3 overflow-hidden space-y-2.5">
        <div
          className={`relative rounded-xl overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.85)] border border-[#BC9368]/30 ${
            aspect === "9:16"
              ? compact
                ? "w-full max-w-[235px] aspect-[9/16]"
                : "w-full max-w-[295px] aspect-[9/16]"
              : aspect === "1:1"
              ? compact
                ? "w-full max-w-[280px] aspect-square"
                : "w-full max-w-[360px] aspect-square"
              : "w-full max-w-[540px] aspect-[16/9]"
          }`}
        >
          <canvas ref={canvasRef} width={width} height={height} className="w-full h-full block object-contain" />

          {/* Progress bar */}
          <div className="absolute bottom-0 inset-x-0 h-1 bg-black/50">
            <div
              className="h-full bg-gradient-to-r from-[#BC9368] via-[#FDE68A] to-[#BC9368] transition-all duration-100"
              style={{ width: `${Math.round(progressRatio * 100)}%` }}
            />
          </div>
        </div>

        {/* Interactive Chapter Scrubber (4-Act Scroll Showcase for Couture Reels, 3-Act for Classic) */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px]">
          {(isCoutureReelTheme(cinemaTheme)
            ? [
                { ratio: 0.05, min: 0, max: 0.24, labelAr: "١. لمس وفك الشريطة/الختم", labelEn: "1. Tap & Unseal" },
                { ratio: 0.30, min: 0.24, max: 0.50, labelAr: "٢. المشهد والأسماء", labelEn: "2. Hero & Names" },
                { ratio: 0.62, min: 0.50, max: 0.80, labelAr: "٣. الجدول وألوان اللبس", labelEn: "3. Timeline & Palette" },
                { ratio: 0.88, min: 0.80, max: 1.01, labelAr: "٤. تأكيد الحضور RSVP", labelEn: "4. Guest RSVP" },
              ]
            : [
                { ratio: 0.04, min: 0, max: 0.25, labelAr: "١. الافتتاحية والقصر", labelEn: "1. Grand Reveal" },
                { ratio: 0.34, min: 0.25, max: 0.56, labelAr: "٢. الأسماء والجوهرة", labelEn: "2. Couple & Ring" },
                { ratio: 0.68, min: 0.56, max: 1.01, labelAr: "٣. الموعد والقاعة", labelEn: "3. Venue & Details" },
              ]
          ).map((act, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => jumpToScene(act.ratio)}
              className={`px-2.5 py-1 rounded-full border transition cursor-pointer ${
                progressRatio >= act.min && progressRatio < act.max
                  ? "bg-[#BC9368]/25 border-[#BC9368] text-[#FDE68A] font-bold"
                  : "bg-[#161412] border-white/10 text-[#A8A29E] hover:text-white"
              }`}
            >
              {isAr ? act.labelAr : act.labelEn}
            </button>
          ))}
          {activeThemeMeta && cinemaTheme !== "CUSTOM_PHOTO" && (
            <span className="px-2 py-1 rounded-full bg-black/50 border border-white/10 text-[#D5B490] font-semibold">
              {isAr ? activeThemeMeta.badgeAr : activeThemeMeta.badgeEn}
            </span>
          )}
        </div>
      </div>

      {/* Action Row: Render HD Video + Save PNG + Share WhatsApp */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            onClick={handleGenerateAndDownload}
            disabled={isRecording}
            data-testid="export-cinema-video-btn"
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] text-xs sm:text-sm font-bold shadow-[0_6px_25px_rgba(188,147,104,0.35)] hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
          >
            {isRecording ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>
                  {isAr ? `جارٍ تصدير المقطع السينمائي... ${recordProgress}%` : `Rendering Cinema Reel... ${recordProgress}%`}
                </span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>
                  {isAr
                    ? `توليد وتحميل الفيديو (${durationSec} ثانية · HD)`
                    : `Render & Download HD Video (${durationSec}s)`}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadPosterPng}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-[#BC9368]/45 bg-[#1B1B1B] text-[#E4D3C4] hover:border-[#BC9368] hover:text-white text-xs font-bold transition cursor-pointer"
          >
            <ImageDown className="w-4 h-4 text-[#BC9368]" />
            <span>{isAr ? "حفظ صورة PNG" : "Save PNG Card"}</span>
          </button>

          <button
            type="button"
            onClick={handleShareInvite}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-emerald-500/40 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-900/40 hover:text-white text-xs font-bold transition cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>{isAr ? "مشاركة واتساب" : "Share WhatsApp"}</span>
          </button>
        </div>

        <div className="text-[11px] text-[#D4D0CD]/75 flex items-center gap-1.5 justify-center">
          <Maximize2 className="w-3.5 h-3.5 text-[#BC9368]" />
          <span>
            {isAr
              ? "يدعم التصدير التلقائي بصيغة MP4 أو WebM بسرعة 30fps مع صوت مدمج جاهز للواتساب والريلز"
              : "Instant 30fps MP4/WebM rendering with embedded soundtrack ready for WhatsApp & Reels"}
          </span>
        </div>
      </div>

      {recordNotice && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2.5 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{recordNotice}</span>
        </div>
      )}

      {recordedUrl && (
        <div className="rounded-xl border border-[#BC9368]/30 bg-black/50 p-3 space-y-2">
          <div className="text-xs font-bold text-[#D5B490]">
            {isAr
              ? `معاينة الفيديو المُصدّر (${recordedExt.toUpperCase()}):`
              : `Exported Video Playback (${recordedExt.toUpperCase()}):`}
          </div>
          <video src={recordedUrl} controls autoPlay loop playsInline className="w-full max-h-[280px] rounded-lg bg-black" />
        </div>
      )}
    </div>
  );
}
