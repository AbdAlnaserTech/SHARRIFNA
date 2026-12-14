"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Crown,
  Film,
  Gamepad2,
  Gift,
  MapPin,
  Music,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Sparkles,
  Trophy,
  Upload,
} from "lucide-react";
import {
  type AnimeActivityTile,
  type AnimeStoryboardDefinition,
} from "@sharrifna/shared";
import { launchLuxuryCelebrationBurst } from "../motion/CinematicMotionEngine";

export interface AnimeStoryInvitationProps {
  storyboard: AnimeStoryboardDefinition;
  honoreeName?: string;
  dateStr?: string;
  timeStr?: string;
  venue?: string;
  hostsText?: string;
  customCharacterImageUrl?: string | null;
  onCustomCharacterUpload?: (dataUrl: string | null) => void;
  initialMode?: "storyboard" | "poster";
  onRsvpClick?: () => void;
  onGenerateVideoClick?: () => void;
  locale?: "ar" | "en";
}

function renderActivityIcon(iconKey: AnimeActivityTile["iconKey"]) {
  switch (iconKey) {
    case "games":
      return <Gamepad2 className="w-4 h-4" />;
    case "photo":
      return <Camera className="w-4 h-4" />;
    case "gifts":
      return <Gift className="w-4 h-4" />;
    case "music":
      return <Music className="w-4 h-4" />;
    case "soccer":
      return <Trophy className="w-4 h-4" />;
    case "crown":
      return <Crown className="w-4 h-4" />;
    case "scroll":
      return <ScrollText className="w-4 h-4" />;
    case "snacks":
    default:
      return <Sparkles className="w-4 h-4" />;
  }
}

export function AnimeStoryInvitation({
  storyboard,
  honoreeName,
  dateStr,
  timeStr,
  venue,
  hostsText,
  customCharacterImageUrl,
  onCustomCharacterUpload,
  initialMode,
  onRsvpClick,
  onGenerateVideoClick,
  locale = "ar",
}: AnimeStoryInvitationProps) {
  const isAr = locale === "ar";
  const effectiveHonoree =
    honoreeName?.trim() ||
    (isAr ? storyboard.sampleHonoreeAr : storyboard.sampleHonoreeEn);
  const effectiveDate = dateStr?.trim() || storyboard.defaultDateStr;
  const effectiveTime = timeStr?.trim() || storyboard.defaultTimeStr;
  const effectiveVenue =
    venue?.trim() || (isAr ? storyboard.defaultVenueAr : storyboard.defaultVenueEn);
  const isNewborn = storyboard.occasionKind === "NEWBORN";

  const defaultMode =
    initialMode ??
    (storyboard.frameVariant === "PARCHMENT_SCROLL" ? "poster" : "storyboard");

  const [viewMode, setViewMode] = useState<"storyboard" | "poster">(defaultMode);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [rsvpPreviewConfirmed, setRsvpPreviewConfirmed] = useState<boolean>(false);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(
    customCharacterImageUrl ?? null
  );

  useEffect(() => {
    setUploadedPreviewUrl(customCharacterImageUrl ?? null);
  }, [customCharacterImageUrl]);

  useEffect(() => {
    setActiveStepIndex(0);
    setIsPlaying(false);
    setViewMode(
      initialMode ??
        (storyboard.frameVariant === "PARCHMENT_SCROLL" ? "poster" : "storyboard")
    );
  }, [storyboard.slug, initialMode, storyboard.frameVariant]);

  useEffect(() => {
    if (!isPlaying || viewMode !== "storyboard") return;
    const timer = window.setInterval(() => {
      setActiveStepIndex((prev) =>
        prev + 1 >= storyboard.scenes.length ? 0 : prev + 1
      );
    }, 2800);
    return () => window.clearInterval(timer);
  }, [isPlaying, viewMode, storyboard.scenes.length]);

  const activeScene =
    storyboard.scenes[activeStepIndex] ?? storyboard.scenes[0]!;
  const activeArtworkSrc = uploadedPreviewUrl || storyboard.imagePath;

  const formatSceneCopy = (raw: string) =>
    raw.replace(/\{honoree\}/g, effectiveHonoree);

  const handleConfirmRsvp = () => {
    setRsvpPreviewConfirmed(true);
    launchLuxuryCelebrationBurst("kids");
    if (onRsvpClick) {
      onRsvpClick();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedPreviewUrl(reader.result);
        onCustomCharacterUpload?.(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetCustomArt = () => {
    setUploadedPreviewUrl(null);
    onCustomCharacterUpload?.(null);
  };

  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    effectiveVenue
  )}`;

  return (
    <div
      data-testid={`anime-story-invitation-${storyboard.slug}`}
      className="w-full space-y-5 font-arabic"
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* Mode Switcher + Play / Custom Character Upload Bar */}
      <div className="rounded-2xl bg-[#151311] border border-white/10 p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-[#0C0A0A] p-1 border border-white/10">
          <button
            type="button"
            data-testid="anime-mode-storyboard-btn"
            onClick={() => setViewMode("storyboard")}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === "storyboard"
                ? "text-[#0C0A0A] shadow"
                : "text-[#D4D0CD] hover:text-white"
            }`}
            style={
              viewMode === "storyboard"
                ? { backgroundColor: storyboard.accentHex }
                : undefined
            }
          >
            <Film className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? `قصة تفاعلية (${storyboard.scenes.length} مشاهد)`
                : `Interactive Story (${storyboard.scenes.length} Scenes)`}
            </span>
          </button>
          <button
            type="button"
            data-testid="anime-mode-poster-btn"
            onClick={() => {
              setIsPlaying(false);
              setViewMode("poster");
            }}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === "poster"
                ? "text-[#0C0A0A] shadow"
                : "text-[#D4D0CD] hover:text-white"
            }`}
            style={
              viewMode === "poster"
                ? { backgroundColor: storyboard.accentHex }
                : undefined
            }
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              {isAr ? "بطاقة الدعوة / الرقعة" : "Parchment Poster Card"}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label
            data-testid="anime-custom-character-upload-label"
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#201D1A] hover:bg-[#2B2622] border border-[#BC9368]/40 text-[11px] font-bold text-[#E5C794] inline-flex items-center gap-1.5 cursor-pointer transition"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>
              {isAr ? "رفع صورة شخصية مخصصة" : "Upload Custom Character"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          {uploadedPreviewUrl && (
            <button
              type="button"
              onClick={handleResetCustomArt}
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/15 text-[11px] text-[#D4D0CD] hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isAr ? "استعادة الأصل" : "Reset"}</span>
            </button>
          )}
          {onGenerateVideoClick && (
            <button
              type="button"
              onClick={onGenerateVideoClick}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#BC9368] to-[#D5B490] text-[#0C0A0A] text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:brightness-105"
            >
              <Film className="w-3.5 h-3.5" />
              <span>{isAr ? "توليد فيديو ريلز 🎬" : "Create Video Reel 🎬"}</span>
            </button>
          )}
        </div>
      </div>

      {/* ====================================================================
          VIEW MODE 1: INTERACTIVE PARCHMENT / POSTER CARD (IMAGE 1 & 5 STYLE)
         ==================================================================== */}
      {viewMode === "poster" && (
        <div
          data-testid="anime-poster-card-stage"
          className="relative w-full max-w-md sm:max-w-lg mx-auto rounded-[24px] sm:rounded-[28px] overflow-hidden border-2 shadow-[0_22px_55px_rgba(0,0,0,0.6)] aspect-[3/4] flex flex-col justify-between"
          style={{ borderColor: `${storyboard.primaryHex}88` }}
        >
          {/* Full-bleed Anime Hero Artwork (focused slightly upper so hero face stays unobstructed) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeArtworkSrc}
            alt={isAr ? storyboard.titleAr : storyboard.titleEn}
            className="absolute inset-0 w-full h-full object-cover object-[50%_20%]"
          />

          {/* Vertical Cinematic Scrim keeping top 45% hero artwork crystal clear & parchment crisp */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(12,10,9,0.08) 0%, rgba(12,10,9,0.22) 42%, rgba(12,10,9,0.86) 100%)",
            }}
          />

          {/* Parchment / Textured Invitation Plaque anchored cleanly in lower half */}
          <div className="relative z-10 p-3.5 sm:p-4 flex flex-col justify-between h-full">
            <div className="flex justify-between items-center gap-2">
              <span
                className="px-3 py-1 rounded-full text-[10px] font-bold backdrop-blur border"
                style={{
                  backgroundColor: "rgba(12,10,9,0.7)",
                  borderColor: `${storyboard.accentHex}66`,
                  color: storyboard.accentHex,
                }}
              >
                ✨ {isAr ? storyboard.archetypeLabelAr : storyboard.archetypeLabelEn}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-black/60 text-[10px] font-semibold text-white/90 border border-white/15">
                {isNewborn
                  ? isAr
                    ? "بشارة مولود"
                    : "Newborn Pass"
                  : isAr
                  ? "بطاقة تفاعلية"
                  : "Interactive Pass"}
              </span>
            </div>

            {/* Signature Aged Parchment Scroll Overlay Panel */}
            <div
              className="mt-auto w-full rounded-2xl p-3.5 sm:p-4 border-2 shadow-[0_14px_35px_rgba(0,0,0,0.45)] space-y-2.5 text-center"
              style={{
                backgroundColor: `${storyboard.parchmentSurfaceHex}EE`,
                color: storyboard.parchmentTextHex,
                borderColor: `${storyboard.primaryHex}99`,
              }}
            >
              <div className="flex justify-center">
                <Crown className="w-4 h-4" style={{ color: storyboard.primaryHex }} />
              </div>

              <div className="space-y-1">
                <div className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wide opacity-80">
                  {isNewborn
                    ? isAr
                      ? "يسرنا أن نبشّركم بقدوم"
                      : "Joyfully Announcing Baby"
                    : isAr
                    ? "دعوة خاصة لحضور"
                    : "Special Invitation To"}
                </div>
                <h3 className="text-base sm:text-lg md:text-xl font-black leading-snug">
                  {isNewborn
                    ? isAr
                      ? `المولود السعيد ${effectiveHonoree}`
                      : `Welcome ${effectiveHonoree}`
                    : isAr
                    ? `عيد ميلاد ${effectiveHonoree}`
                    : `${effectiveHonoree}'s Birthday`}
                </h3>
                <p className="text-[11px] sm:text-xs leading-relaxed font-semibold opacity-85">
                  {hostsText?.trim() ||
                    (isNewborn
                      ? isAr
                        ? "بارك الله لكم في الموهوب وشكرتم الواهب — تشرفنا زيارتكم"
                        : "Blessed beyond measure — come welcome our little miracle!"
                      : isAr
                      ? "يسعدني حضوركم ومشاركتي الاحتفال وأجمل اللحظات"
                      : "Delighted to invite you for fun, games & cake!")}
                </p>
              </div>

              {/* 3 Classic Parchment Info Columns: Date / Time / Location (Image 1 Style) */}
              <div
                className="grid grid-cols-3 gap-2 py-2 border-y text-[10px] font-bold"
                style={{ borderColor: `${storyboard.primaryHex}44` }}
              >
                <div className="space-y-0.5 flex flex-col items-center">
                  <Calendar className="w-3.5 h-3.5" style={{ color: storyboard.primaryHex }} />
                  <span className="leading-snug">{effectiveDate}</span>
                </div>
                <div
                  className="space-y-0.5 flex flex-col items-center border-x px-1.5"
                  style={{ borderColor: `${storyboard.primaryHex}33` }}
                >
                  <Clock className="w-3.5 h-3.5" style={{ color: storyboard.primaryHex }} />
                  <span className="leading-snug">{effectiveTime}</span>
                </div>
                <div className="space-y-0.5 flex flex-col items-center">
                  <MapPin className="w-3.5 h-3.5" style={{ color: storyboard.primaryHex }} />
                  <span className="leading-snug">{effectiveVenue}</span>
                </div>
              </div>

              <button
                type="button"
                data-testid="anime-poster-rsvp-btn"
                onClick={handleConfirmRsvp}
                className="w-full min-h-[38px] rounded-xl px-3 py-2 text-xs font-extrabold text-white shadow transition hover:brightness-110 cursor-pointer flex items-center justify-center gap-1.5"
                style={{ backgroundColor: storyboard.primaryHex }}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {rsvpPreviewConfirmed
                    ? isAr
                      ? "تم تأكيد حضورك ✓"
                      : "Confirmed! ✓"
                    : isAr
                    ? "أؤكد حضوري"
                    : "Confirm RSVP"}
                </span>
              </button>
            </div>

            <div className="text-center">
              <span className="inline-block px-3 py-1 rounded-full bg-black/70 text-[10px] text-[#FDE68A] border border-white/15">
                {isNewborn
                  ? isAr
                    ? `قدوم ${effectiveHonoree} أنار الدار بهجةً وسروراً ✨`
                    : `Our world glows brighter welcoming ${effectiveHonoree} ✨`
                  : isAr
                  ? `وجودكم يزيد احتفال ${effectiveHonoree} فرحاً وسعادة ✨`
                  : `Your presence brings extra joy to ${effectiveHonoree} ✨`}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          VIEW MODE 2: INTERACTIVE 9-SCENE STORYBOARD STAGE (IMAGES 2, 3, 4 STYLE)
         ==================================================================== */}
      {viewMode === "storyboard" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 xl:gap-6 items-start">
          {/* Active Animated Scene Viewport (Left / Start 5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div
              data-testid="anime-storyboard-active-stage"
              className="relative w-full max-w-md lg:max-w-none mx-auto rounded-[24px] sm:rounded-[28px] overflow-hidden border-2 shadow-[0_24px_60px_rgba(0,0,0,0.65)] aspect-[3/4] flex flex-col justify-between"
              style={{ borderColor: storyboard.primaryHex }}
            >
              {/* Animated Camera Layer */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeArtworkSrc}
                alt={formatSceneCopy(
                  isAr ? activeScene.headlineAr : activeScene.headlineEn
                )}
                className="absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out"
                style={{
                  transform: activeScene.cameraTransform,
                  objectPosition: activeScene.imageFocus,
                }}
              />
              <div
                className="absolute inset-0 transition-opacity duration-500"
                style={{ background: activeScene.scrimGradient }}
              />

              {/* Top Progress Dots & Scene Badge */}
              <div className="relative z-10 p-4 space-y-2.5">
                <div className="grid grid-cols-9 gap-1">
                  {storyboard.scenes.map((sc, idx) => (
                    <button
                      key={sc.stepNumber}
                      type="button"
                      aria-label={`Scene ${sc.stepNumber}`}
                      onClick={() => {
                        setIsPlaying(false);
                        setActiveStepIndex(idx);
                      }}
                      className="h-1.5 rounded-full transition-all cursor-pointer"
                      style={{
                        backgroundColor:
                          idx <= activeStepIndex
                            ? storyboard.accentHex
                            : "rgba(255,255,255,0.28)",
                      }}
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span
                    className="px-3 py-1 rounded-full text-[11px] font-extrabold text-[#0C0A0A] shadow"
                    style={{ backgroundColor: storyboard.accentHex }}
                  >
                    {isAr ? activeScene.badgeAr : activeScene.badgeEn}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-black/65 border border-white/25 text-white text-xs font-black flex items-center justify-center tabular-nums">
                    {activeScene.stepNumber}
                  </span>
                </div>
              </div>

              {/* Dynamic Scene Foreground Content */}
              <div className="relative z-10 p-4 sm:p-5 space-y-3">
                {/* Details + RSVP Interactive Card on Scene 5 */}
                {activeScene.kind === "DETAILS_RSVP" && (
                  <div
                    className="rounded-2xl p-3.5 border-2 shadow-xl space-y-2 backdrop-blur-md"
                    style={{
                      backgroundColor: `${storyboard.parchmentSurfaceHex}F0`,
                      color: storyboard.parchmentTextHex,
                      borderColor: storyboard.primaryHex,
                    }}
                  >
                    <div className="flex items-start gap-2 text-[11px] font-bold leading-snug">
                      <Calendar className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: storyboard.primaryHex }} />
                      <span>{effectiveDate}</span>
                    </div>
                    <div className="flex items-start gap-2 text-[11px] font-bold leading-snug">
                      <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: storyboard.primaryHex }} />
                      <span>{effectiveTime}</span>
                    </div>
                    <div className="flex items-start gap-2 text-[11px] font-bold leading-snug">
                      <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: storyboard.primaryHex }} />
                      <span>{effectiveVenue}</span>
                    </div>
                    <button
                      type="button"
                      data-testid="anime-scene-rsvp-btn"
                      onClick={handleConfirmRsvp}
                      className="w-full min-h-[40px] rounded-xl text-xs font-extrabold text-white flex items-center justify-center gap-1.5 cursor-pointer shadow transition hover:brightness-110"
                      style={{ backgroundColor: storyboard.primaryHex }}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {rsvpPreviewConfirmed
                          ? isAr
                            ? "تم تأكيد الحضور ✓"
                            : "Attendance Confirmed ✓"
                          : isAr
                          ? "أؤكد حضوري"
                          : "Confirm Attendance"}
                      </span>
                    </button>
                  </div>
                )}

                {/* 4 Fun Activities Grid on Scene 6 */}
                {activeScene.kind === "ACTIVITIES_GRID" && (
                  <div
                    className="rounded-2xl p-3.5 border-2 shadow-xl backdrop-blur-md space-y-2"
                    style={{
                      backgroundColor: `${storyboard.parchmentSurfaceHex}EE`,
                      color: storyboard.parchmentTextHex,
                      borderColor: storyboard.primaryHex,
                    }}
                  >
                    <div className="text-xs font-black text-center">
                      {isAr ? "الأنشطة والفقرات" : "Party Activities"}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {storyboard.activities.map((act) => (
                        <div
                          key={act.labelEn}
                          className="rounded-xl bg-white/80 p-2 flex items-center gap-2 text-[11px] font-bold border border-black/5"
                        >
                          <span style={{ color: storyboard.primaryHex }}>
                            {renderActivityIcon(act.iconKey)}
                          </span>
                          <span className="truncate">
                            {isAr ? act.labelAr : act.labelEn}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Venue Map Pin Card on Scene 7 */}
                {activeScene.kind === "LOCATION_MAP" && (
                  <div
                    className="rounded-2xl p-4 border-2 shadow-xl backdrop-blur-md text-center space-y-2.5"
                    style={{
                      backgroundColor: `${storyboard.parchmentSurfaceHex}F0`,
                      color: storyboard.parchmentTextHex,
                      borderColor: storyboard.primaryHex,
                    }}
                  >
                    <div className="w-10 h-10 rounded-full mx-auto flex items-center justify-center text-white shadow" style={{ backgroundColor: storyboard.primaryHex }}>
                      <Compass className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-black">{effectiveVenue}</div>
                    <a
                      href={mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[38px] rounded-xl text-xs font-extrabold text-white inline-flex items-center justify-center gap-1.5 shadow transition hover:brightness-110"
                      style={{ backgroundColor: storyboard.primaryHex }}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{isAr ? "فتح الخريطة" : "Open Location Map"}</span>
                    </a>
                  </div>
                )}

                {/* Main Scene Copy Overlay */}
                <div className="rounded-2xl bg-black/70 backdrop-blur-md border border-white/15 p-3.5 space-y-1">
                  <h3 className="text-base sm:text-lg font-black text-white leading-snug">
                    {formatSceneCopy(
                      isAr ? activeScene.headlineAr : activeScene.headlineEn
                    )}
                  </h3>
                  <p className="text-xs text-[#E5E0DB] leading-relaxed">
                    {formatSceneCopy(
                      isAr ? activeScene.sublineAr : activeScene.sublineEn
                    )}
                  </p>
                </div>

                {/* Storyboard Transport Controls */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    data-testid="anime-storyboard-play-btn"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="min-h-[40px] flex-1 rounded-xl text-xs font-extrabold text-[#0C0A0A] inline-flex items-center justify-center gap-1.5 cursor-pointer shadow"
                    style={{ backgroundColor: storyboard.accentHex }}
                  >
                    {isPlaying ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isPlaying
                        ? isAr
                          ? "إيقاف العرض"
                          : "Pause Story"
                        : isAr
                        ? "تشغيل القصة كاملة ▶"
                        : "Play Full Story ▶"}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-label="Previous scene"
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveStepIndex((i) =>
                        i === 0 ? storyboard.scenes.length - 1 : i - 1
                      );
                    }}
                    className="min-h-[40px] w-10 rounded-xl bg-black/75 border border-white/20 text-white flex items-center justify-center cursor-pointer hover:border-white/50"
                  >
                    {isAr ? (
                      <ChevronRight className="w-4 h-4" />
                    ) : (
                      <ChevronLeft className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Next scene"
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveStepIndex((i) =>
                        i + 1 >= storyboard.scenes.length ? 0 : i + 1
                      );
                    }}
                    className="min-h-[40px] w-10 rounded-xl bg-black/75 border border-white/20 text-white flex items-center justify-center cursor-pointer hover:border-white/50"
                  >
                    {isAr ? (
                      <ChevronLeft className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 9-Scene Interactive Storyboard Strip Grid (Right / End 7 cols — matching Images 2, 3, 4!) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-bold text-[#FDE68A]">
                {isAr
                  ? `لوحة المشاهد التفاعلية (${storyboard.scenes.length} مشاهد — اضغط على أي مشهد للمعاينة)`
                  : `Interactive Scene Board (${storyboard.scenes.length} Scenes — Tap Any Tile)`}
              </div>
              <span className="text-[11px] text-[#ABA49D] tabular-nums">
                {activeStepIndex + 1} / {storyboard.scenes.length}
              </span>
            </div>

            <div
              data-testid="anime-storyboard-tiles-grid"
              className="grid grid-cols-3 gap-2.5 sm:gap-3"
            >
              {storyboard.scenes.map((scene, idx) => {
                const selected = idx === activeStepIndex;
                return (
                  <button
                    key={scene.stepNumber}
                    type="button"
                    data-testid={`anime-scene-tile-${scene.stepNumber}`}
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveStepIndex(idx);
                    }}
                    className={`group relative rounded-2xl overflow-hidden border-2 text-start transition-all cursor-pointer aspect-[3/4] flex flex-col justify-between ${
                      selected
                        ? "scale-[1.02] shadow-[0_0_24px_rgba(250,204,21,0.35)]"
                        : "border-white/15 opacity-85 hover:opacity-100 hover:border-white/40"
                    }`}
                    style={
                      selected
                        ? { borderColor: storyboard.accentHex }
                        : undefined
                    }
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeArtworkSrc}
                      alt={isAr ? scene.captionAr : scene.captionEn}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      style={{
                        transform: scene.cameraTransform,
                        objectPosition: scene.imageFocus,
                      }}
                    />
                    <div
                      className="absolute inset-0"
                      style={{ background: scene.scrimGradient }}
                    />

                    <div className="relative z-10 p-2 flex justify-between items-start">
                      <span
                        className="w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center shadow tabular-nums"
                        style={{
                          backgroundColor: selected
                            ? storyboard.accentHex
                            : "rgba(12,10,9,0.8)",
                          color: selected ? "#0C0A0A" : "#FFFFFF",
                        }}
                      >
                        {scene.stepNumber}
                      </span>
                      <span className="w-6 h-6 rounded-full bg-black/55 border border-white/25 flex items-center justify-center text-white">
                        <Play className="w-3 h-3" />
                      </span>
                    </div>

                    <div className="relative z-10 p-1.5 sm:p-2 bg-black/75 border-t border-white/10">
                      <div className="text-[10px] sm:text-[11px] font-bold text-white truncate text-center">
                        {isAr ? scene.captionAr : scene.captionEn}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
