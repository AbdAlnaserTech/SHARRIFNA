"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Upload,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  Share2,
  Check,
  CheckCircle2,
  Copy,
  ChefHat,
  Flame,
  UtensilsCrossed,
  BookOpen,
  Package,
  X,
  Globe,
  Eye,
  EyeOff,
  Receipt,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import {
  LITTLE_CHEF_MEDIA,
  LITTLE_CHEF_PALETTE,
  CHEF_MENU_PAGES,
  FUTURE_CHEF_KIT_ITEMS,
  formatKitchenCountdown,
  sanitizeChefText,
  isSafeHttpUrl,
  type ChefMenuPageKey,
  type ChefChallengeSummary,
} from "./littleChefModel";
import {
  PizzaRestaurantChallenge,
  MySignaturePizzaBuilder,
  ChefCertificateCard,
} from "./LittleChefModules";

export interface LittleChefRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
  wish?: string;
}

export interface LittleChefShowcaseProps {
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
  onRsvpConfirm?: (payload?: LittleChefRsvpPayload) => void | Promise<void>;
}

const CHECKER_STYLE: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(90deg, #D93628 0px, #D93628 18px, #FFFFFF 18px, #FFFFFF 36px)",
};

export function LittleChefShowcase({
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
  cityEn,
  addressAr,
  addressEn,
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
  onToggleLocale,
  onRsvpConfirm,
}: LittleChefShowcaseProps) {
  const [locale, setLocale] = useState<"ar" | "en">("ar");
  const isAr = locale === "ar";

  // Opening sequence: closed -> opening -> video -> menu
  const [stage, setStage] = useState<"box" | "video" | "menu">("box");
  const [boxOpen, setBoxOpen] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Menu navigation
  const [viewMode, setViewMode] = useState<"paged" | "scroll">("paged");
  const [pageIdx, setPageIdx] = useState(0);
  const [showEditor, setShowEditor] = useState(false);

  // Editable live customization fields
  const [childName, setChildName] = useState(
    sanitizeChefText(headlineAr, 48) || (isAr ? "سعود" : "Saud"),
  );
  const [childAge, setChildAge] = useState("7");
  const [hideAge, setHideAge] = useState(false);
  const [restaurantName, setRestaurantName] = useState(
    isAr ? "بيتزا الشيف الصغير" : "Little Chef Pizzeria",
  );
  const [eventTitle, setEventTitle] = useState(
    sanitizeChefText(titleAr, 64) || "الشيف الصغير — حفلة بيتزا",
  );
  const [inviteMessage, setInviteMessage] = useState(
    sanitizeChefText(poemAr, 240) ||
      "أهلاً بكم في مطعمنا الإيطالي الصغير، حيث نعجن المرح ونخبز أجمل الذكريات معاً.",
  );
  const [guestName, setGuestName] = useState(sanitizeChefText(guestNameProp, 44));
  const [eventDateState, setEventDateState] = useState(eventDate);
  const [venueName, setVenueName] = useState(
    sanitizeChefText(venueAr, 80) || "الرياض",
  );
  const [addressText, setAddressText] = useState(
    sanitizeChefText(addressAr || cityAr || "", 120),
  );
  const [customMapUrl, setCustomMapUrl] = useState(mapUrl || "");
  const [customPhoto, setCustomPhoto] = useState<string>(
    customPhotoUrl || LITTLE_CHEF_MEDIA.pizzeria,
  );
  const [customVideo, setCustomVideo] = useState<string>(
    heroVideoUrl || LITTLE_CHEF_MEDIA.video,
  );
  const [primaryColor, setPrimaryColor] = useState<string>(LITTLE_CHEF_PALETTE.tomatoRed);
  const [accentColor, setAccentColor] = useState<string>(LITTLE_CHEF_PALETTE.basilGreen);
  const [enableChallenge, setEnableChallenge] = useState(true);
  const [enableBuilder, setEnableBuilder] = useState(true);
  const [enableCertificate, setEnableCertificate] = useState(true);
  const [enableKitPreview, setEnableKitPreview] = useState(true);
  const [challengeDuration, setChallengeDuration] = useState(30);
  const [expiredMessage, setExpiredMessage] = useState("حان وقت تشغيل المطبخ");

  // Interactive modules state
  const [challengeSummary, setChallengeSummary] = useState<ChefChallengeSummary | null>(null);
  const [signaturePizzaName, setSignaturePizzaName] = useState("مارغريتا العائلة");

  // Countdown tick
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const countdown = useMemo(
    () => formatKitchenCountdown(eventDateState, nowMs),
    [eventDateState, nowMs],
  );

  // RSVP table reservation state (strictly separate from pizza game orders)
  const [rsvpGuestName, setRsvpGuestName] = useState(sanitizeChefText(guestNameProp, 44));
  const [rsvpStatus, setRsvpStatus] = useState<"CONFIRMED" | "DECLINED">("CONFIRMED");
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpNotes, setRsvpNotes] = useState("");
  const [dietaryEnabled, setDietaryEnabled] = useState(false);
  const [dietaryNote, setDietaryNote] = useState("");
  const [rsvpReceipt, setRsvpReceipt] = useState<{
    code: string;
    name: string;
    status: "CONFIRMED" | "DECLINED";
    companions: number;
    time: string;
    dietary?: string;
  } | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  const handleOpenBox = () => {
    if (boxOpen) return;
    setBoxOpen(true);
    window.setTimeout(() => {
      setStage("video");
    }, 650);
  };

  const handleToggleLocale = () => {
    const next = isAr ? "en" : "ar";
    setLocale(next);
    if (next === "en" && restaurantName === "بيتزا الشيف الصغير") {
      setRestaurantName("Little Chef Pizzeria");
    } else if (next === "ar" && restaurantName === "Little Chef Pizzeria") {
      setRestaurantName("بيتزا الشيف الصغير");
    }
    onToggleLocale?.(next);
  };

  const handleVideoTogglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      el.pause();
      setVideoPlaying(false);
    }
  };

  const handleVideoReplay = () => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = 0;
    void el.play().catch(() => {});
    setVideoPlaying(true);
  };

  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setCustomPhoto(url);
  };

  const handleLocalVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("video/")) return;
    const url = URL.createObjectURL(file);
    setCustomVideo(url);
    setVideoFailed(false);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const safeName = sanitizeChefText(rsvpGuestName, 60) || (isAr ? "ضيف كريم" : "Honored Guest");
    const combinedNotes = [
      sanitizeChefText(rsvpNotes, 160),
      dietaryEnabled && dietaryNote.trim()
        ? `${isAr ? "ملاحظة غذائية" : "Dietary"}: ${sanitizeChefText(dietaryNote, 80)}`
        : "",
    ]
      .filter(Boolean)
      .join(" | ");

    await onRsvpConfirm?.({
      status: rsvpStatus,
      companionsConfirmed: rsvpStatus === "CONFIRMED" ? rsvpCompanions : 0,
      guestName: safeName,
      wish: combinedNotes || undefined,
    });

    const receiptCode = `LC-${String(Date.now()).slice(-5)}`;
    setRsvpReceipt({
      code: receiptCode,
      name: safeName,
      status: rsvpStatus,
      companions: rsvpStatus === "CONFIRMED" ? rsvpCompanions : 0,
      time: new Date().toLocaleTimeString(isAr ? "ar-SA" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      dietary: dietaryEnabled ? sanitizeChefText(dietaryNote, 80) : undefined,
    });
  };

  const handleShareInvite = async () => {
    const shareText = isAr
      ? `دعوة خاصة إلى ${restaurantName} — ${eventTitle}`
      : `You are invited to ${restaurantName} — ${eventTitle}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: restaurantName,
          text: shareText,
          url: window.location.href,
        });
        return;
      }
      await navigator.clipboard?.writeText(`${shareText} ${window.location.href}`);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    } catch {
      // User dismissed share
    }
  };

  const handleChallengeUpdate = useCallback((summary: ChefChallengeSummary) => {
    setChallengeSummary(summary);
  }, []);

  const visiblePages = useMemo(() => {
    return CHEF_MENU_PAGES.filter((page) => {
      if (page.key === "kitchen" && !enableChallenge && !enableBuilder && !enableCertificate) {
        return false;
      }
      return true;
    });
  }, [enableChallenge, enableBuilder, enableCertificate]);

  const currentPageKey: ChefMenuPageKey =
    visiblePages[Math.min(pageIdx, visiblePages.length - 1)]?.key || "cover";

  const resolvedMapHref = isSafeHttpUrl(customMapUrl)
    ? customMapUrl
    : `https://maps.google.com/?q=${encodeURIComponent(addressText || venueName || "Riyadh")}`;

  const dateDisplay = useMemo(() => {
    const parsed = new Date(eventDateState);
    if (!Number.isFinite(parsed.getTime())) return eventDateState;
    return parsed.toLocaleDateString(isAr ? "ar-SA" : "en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: timezone || "Asia/Riyadh",
    });
  }, [eventDateState, isAr, timezone]);

  const timeDisplay = useMemo(() => {
    const parsed = new Date(eventDateState);
    if (!Number.isFinite(parsed.getTime())) return "";
    return parsed.toLocaleTimeString(isAr ? "ar-SA" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone || "Asia/Riyadh",
    });
  }, [eventDateState, isAr, timezone]);

  const shouldRenderSection = (key: ChefMenuPageKey) =>
    viewMode === "scroll" || currentPageKey === key;

  const containerWidth = viewportMode === "tablet" ? "max-w-[740px]" : "max-w-[440px]";

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      data-testid="little-chef-showcase"
      style={{
        fontFamily: fontFamilyCss || undefined,
        ["--lc-primary" as string]: primaryColor,
        ["--lc-accent" as string]: accentColor,
      }}
      className={`relative mx-auto w-full ${containerWidth} overflow-hidden rounded-[2rem] border border-[#996039]/35 bg-[#FFF3DC] text-[#2F1D12] shadow-2xl`}
    >
      {/* Top Italian checkered trim */}
      <div aria-hidden="true" className="h-2.5 w-full" style={CHECKER_STYLE} />

      {/* Top utility bar */}
      <div className="flex items-center justify-between gap-2 bg-[#2F1D12] px-4 py-2.5 text-[#FFF3DC]">
        <div className="flex items-center gap-2 min-w-0">
          <ChefHat className="w-4 h-4 shrink-0 text-[#F5C451]" />
          <span className="truncate text-xs font-black">{restaurantName}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleLocale}
            className="inline-flex items-center gap-1 rounded-full border border-[#F5C451]/40 px-2.5 py-1 text-[10px] font-bold text-[#F5C451]"
          >
            <Globe className="w-3 h-3" />
            {isAr ? "EN" : "عربي"}
          </button>
          {stage === "menu" && (
            <button
              type="button"
              onClick={() => setShowEditor((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-full bg-[#D93628] px-2.5 py-1 text-[10px] font-bold text-white"
            >
              <SlidersHorizontal className="w-3 h-3" />
              {isAr ? "تخصيص" : "Edit"}
            </button>
          )}
        </div>
      </div>

      {/* STAGE 1: Closed Kraft Pizza Box Opening */}
      {stage === "box" && (
        <section
          data-testid="little-chef-box-opener"
          className="relative flex min-h-[600px] flex-col items-center justify-center bg-[#996039] px-6 py-12 text-center"
          style={{
            backgroundImage:
              "radial-gradient(circle at 30% 20%, rgba(245,196,81,0.18), transparent 55%), linear-gradient(160deg, #996039 0%, #744526 100%)",
          }}
        >
          <p className="mb-5 text-xs font-bold tracking-widest uppercase text-[#F5C451]">
            {isAr ? "مطبخ إيطالي خاص" : "Private Italian Trattoria"}
          </p>

          {/* 3D CSS Kraft Pizza Box */}
          <button
            type="button"
            onClick={handleOpenBox}
            aria-label={isAr ? "افتح علبة البيتزا" : "Open the pizza box"}
            className="group relative w-72 sm:w-80 h-72 sm:h-80 focus:outline-none"
            style={{ perspective: "1000px" }}
          >
            {/* Inside revealed content */}
            <div className="absolute inset-0 rounded-2xl border-4 border-[#A67748] bg-[#FFF3DC] p-4 shadow-inner flex flex-col items-center justify-center">
              <img
                src={LITTLE_CHEF_MEDIA.pizza}
                alt={isAr ? "بيتزا طازجة" : "Fresh Margherita pizza"}
                className="w-40 h-40 rounded-full object-cover shadow-lg border-4 border-[#F5C451]"
              />
              <p className="mt-3 text-xs font-black text-[#D93628]">
                {isAr ? "أهلاً بكم في مطبخنا!" : "Welcome to our kitchen!"}
              </p>
            </div>

            {/* Hinged Box Lid */}
            <div
              className="absolute inset-0 rounded-2xl border-4 border-[#8A5F36] bg-[#C99B6B] shadow-2xl transition-transform duration-700 ease-out flex flex-col items-center justify-between p-5"
              style={{
                transformOrigin: "top center",
                transform: boxOpen ? "rotateX(118deg) translateY(-18px)" : "rotateX(0deg)",
                backfaceVisibility: "hidden",
              }}
            >
              <div className="h-3 w-full rounded-sm" style={CHECKER_STYLE} />
              <div className="rounded-2xl border-2 border-dashed border-[#2F1D12]/40 bg-[#FFF3DC] px-4 py-4 w-full shadow-sm">
                <ChefHat className="mx-auto w-9 h-9 text-[#D93628]" />
                <p className="mt-2 text-sm font-black text-[#2F1D12]">
                  {isAr ? "طلب خاص جداً بانتظارك" : "A Very Special Order Awaits"}
                </p>
                {guestName && (
                  <p className="mt-1 text-xs font-bold text-[#246B43]">
                    {isAr ? `إلى: ${guestName}` : `For: ${guestName}`}
                  </p>
                )}
                <p className="mt-1 text-[11px] font-semibold text-[#6B4E38]">
                  {restaurantName}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D93628] px-4 py-2 text-xs font-black text-white shadow group-hover:scale-105 transition">
                <Flame className="w-3.5 h-3.5" />
                {isAr ? "اضغط لفتح العلبة" : "Tap to Open Box"}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStage("menu")}
            className="mt-8 text-[11px] font-bold text-[#FFF3DC]/80 underline underline-offset-4 hover:text-white"
          >
            {isAr ? "تخطي إلى قائمة المطعم" : "Skip directly to menu"}
          </button>
        </section>
      )}

      {/* STAGE 2: Cinematic Wood-Oven Video */}
      {stage === "video" && (
        <section
          data-testid="little-chef-video-stage"
          className="relative min-h-[580px] bg-[#1E130D] flex flex-col justify-between overflow-hidden"
        >
          {!videoFailed ? (
            <video
              ref={videoRef}
              src={customVideo}
              poster={LITTLE_CHEF_MEDIA.oven}
              autoPlay
              muted={videoMuted}
              playsInline
              loop
              onError={() => setVideoFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img
              src={LITTLE_CHEF_MEDIA.oven}
              alt={isAr ? "فرن البيتزا الإيطالي" : "Wood-fired brick oven"}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#2F1D12]/90 via-transparent to-[#2F1D12]/45" />

          <div className="relative z-10 flex items-center justify-between p-4">
            <span className="rounded-full bg-[#F5C451] px-3 py-1 text-[10px] font-black text-[#2F1D12]">
              {isAr ? "فرن الحطب مباشر" : "Wood-Fired Oven"}
            </span>
            <button
              type="button"
              onClick={() => setStage("menu")}
              className="inline-flex items-center gap-1 rounded-full bg-black/50 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur"
            >
              <SkipForward className="w-3.5 h-3.5" />
              {isAr ? "تخطي" : "Skip"}
            </button>
          </div>

          <div className="relative z-10 p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-[#FFF3DC] drop-shadow">{restaurantName}</h2>
              <p className="text-xs font-semibold text-[#F5C451]">{eventTitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleVideoTogglePlay}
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
                onClick={handleVideoReplay}
                className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-2 text-xs font-bold text-white backdrop-blur"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {isAr ? "إعادة" : "Replay"}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setStage("menu")}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#D93628] px-4 py-3 text-sm font-black text-white shadow-lg"
            >
              <BookOpen className="w-4 h-4" />
              {isAr ? "تصفح قائمة المطعم" : "Open Restaurant Menu"}
            </button>
          </div>
        </section>
      )}

      {/* STAGE 3: Browsable Italian Trattoria Menu */}
      {stage === "menu" && (
        <div data-testid="little-chef-menu" className="space-y-4 p-4 pb-8">
          {/* Navigation toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FBF1DE] border border-[#996039]/25 p-2">
            <div className="flex flex-wrap gap-1">
              {visiblePages.map((pg, idx) => (
                <button
                  key={pg.key}
                  type="button"
                  onClick={() => {
                    setViewMode("paged");
                    setPageIdx(idx);
                  }}
                  className={`rounded-xl px-2.5 py-1.5 text-[10px] font-black transition ${
                    viewMode === "paged" && currentPageKey === pg.key
                      ? "bg-[#D93628] text-white"
                      : "bg-white text-[#6B4E38] hover:bg-[#FFF3DC]"
                  }`}
                >
                  {isAr ? pg.labelAr : pg.labelEn}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setViewMode((prev) => (prev === "paged" ? "scroll" : "paged"))}
              className="rounded-xl border border-[#246B43]/30 bg-white px-2.5 py-1.5 text-[10px] font-bold text-[#246B43]"
            >
              {viewMode === "paged"
                ? isAr
                  ? "عرض متصل"
                  : "Scroll all"
                : isAr
                  ? "عرض كقائمة"
                  : "Paged menu"}
            </button>
          </div>

          {/* COVER */}
          {shouldRenderSection("cover") && (
            <section className="overflow-hidden rounded-3xl border border-[#996039]/30 bg-white shadow-md">
              <div className="relative h-80 w-full">
                <img
                  src={customPhoto}
                  alt={restaurantName}
                  className="h-full w-full object-cover"
                />
                {/* Dynamic restaurant sign aligned cleanly near the blank upper frame */}
                <div className="absolute inset-x-6 top-8 rounded-xl border-2 border-[#996039]/60 bg-[#FFF3DC]/95 px-4 py-2 text-center shadow-lg">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#246B43]">
                    {isAr ? "تراتوريا إيطالية خاصة" : "Little Italian Trattoria"}
                  </p>
                  <h1 className="text-xl font-black text-[#D93628]">{restaurantName}</h1>
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2F1D12]/90 via-[#2F1D12]/40 to-transparent p-5 text-[#FFF3DC]">
                  <p className="text-lg font-black">{eventTitle}</p>
                  <p className="mt-1 text-xs font-semibold text-[#F5C451]">
                    {isAr ? `مع الشيف الصغير: ${childName}` : `With Little Chef: ${childName}`}
                    {!hideAge && childAge ? (isAr ? ` · ${childAge} سنوات` : ` · Age ${childAge}`) : ""}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 bg-[#FBF1DE] p-4 text-center text-xs font-bold text-[#2F1D12]">
                <div className="rounded-xl border border-[#996039]/20 bg-white p-2.5">
                  <Clock className="mx-auto mb-1 w-4 h-4 text-[#D93628]" />
                  <p className="text-[11px]">{dateDisplay}</p>
                </div>
                <div className="rounded-xl border border-[#996039]/20 bg-white p-2.5">
                  <MapPin className="mx-auto mb-1 w-4 h-4 text-[#246B43]" />
                  <p className="text-[11px]">{venueName}</p>
                </div>
              </div>
            </section>
          )}

          {/* PAGE 1: INVITATION MESSAGE */}
          {shouldRenderSection("invite") && (
            <section className="rounded-3xl border border-[#996039]/25 bg-[#FBF1DE] p-5 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-dashed border-[#996039]/30 pb-2">
                <span className="text-[11px] font-black text-[#D93628]">
                  {isAr ? "صفحة 01 · رسالة الدعوة" : "Page 01 · Invitation"}
                </span>
                <UtensilsCrossed className="w-4 h-4 text-[#246B43]" />
              </div>
              <img
                src={LITTLE_CHEF_MEDIA.workshop}
                alt={isAr ? "طاولة ورشة البيتزا" : "Pizza workshop wooden table"}
                className="h-52 w-full rounded-2xl object-cover shadow"
              />
              {guestName && (
                <p className="text-sm font-black text-[#246B43]">
                  {isAr ? `ضيفنا العزيز ${guestName}،` : `Dear ${guestName},`}
                </p>
              )}
              <p className="text-sm leading-relaxed font-semibold text-[#2F1D12]">
                {inviteMessage}
              </p>
              {(hostsAr || hostsEn) && (
                <p className="rounded-xl border border-[#996039]/20 bg-white px-3 py-2 text-xs font-bold text-[#6B4E38]">
                  {isAr ? hostsAr : hostsEn}
                </p>
              )}
            </section>
          )}

          {/* PAGE 2: LITTLE CHEF & WORKSHOP */}
          {shouldRenderSection("chef") && (
            <section className="rounded-3xl border border-[#996039]/25 bg-white p-5 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-dashed border-[#996039]/30 pb-2">
                <span className="text-[11px] font-black text-[#246B43]">
                  {isAr ? "صفحة 02 · الشيف والورشة" : "Page 02 · Chef & Workshop"}
                </span>
                <ChefHat className="w-4 h-4 text-[#D93628]" />
              </div>
              <div className="rounded-2xl bg-[#FFF3DC] p-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black text-[#2F1D12]">{childName}</h3>
                  <p className="text-xs font-semibold text-[#6B4E38]">
                    {isAr ? "رئيس مطبخ البيتزا الإيطالي" : "Head Chef of the Day"}
                    {!hideAge && childAge ? (isAr ? ` · العمر ${childAge}` : ` · Turning ${childAge}`) : ""}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-[#D93628] text-white flex items-center justify-center shrink-0">
                  <ChefHat className="w-6 h-6" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <figure className="space-y-1">
                  <img
                    src={LITTLE_CHEF_MEDIA.dough}
                    alt={isAr ? "عجن ورمي عجينة البيتزا" : "Fresh tossed pizza dough"}
                    className="h-36 w-full rounded-2xl object-cover"
                  />
                  <figcaption className="text-center text-[10px] font-bold text-[#6B4E38]">
                    {isAr ? "1. فرد العجينة الطازجة" : "1. Toss the dough"}
                  </figcaption>
                </figure>
                <figure className="space-y-1">
                  <img
                    src={LITTLE_CHEF_MEDIA.ingredients}
                    alt={isAr ? "مكونات البيتزا الطازجة" : "Fresh Italian ingredients"}
                    className="h-36 w-full rounded-2xl object-cover"
                  />
                  <figcaption className="text-center text-[10px] font-bold text-[#6B4E38]">
                    {isAr ? "2. اختيار الإضافات" : "2. Pick toppings"}
                  </figcaption>
                </figure>
                <figure className="space-y-1">
                  <img
                    src={LITTLE_CHEF_MEDIA.oven}
                    alt={isAr ? "الخبز في فرن الحطب" : "Wood-fired oven baking"}
                    className="h-36 w-full rounded-2xl object-cover"
                  />
                  <figcaption className="text-center text-[10px] font-bold text-[#6B4E38]">
                    {isAr ? "3. الخبز في فرن الحطب" : "3. Brick oven bake"}
                  </figcaption>
                </figure>
                <figure className="space-y-1">
                  <img
                    src={LITTLE_CHEF_MEDIA.pizza}
                    alt={isAr ? "تقديم بيتزا مارغريتا" : "Fresh cheesy pizza slice"}
                    className="h-36 w-full rounded-2xl object-cover"
                  />
                  <figcaption className="text-center text-[10px] font-bold text-[#6B4E38]">
                    {isAr ? "4. التذوق والمشاركة" : "4. Slice & share"}
                  </figcaption>
                </figure>
              </div>
              {enableKitPreview && (
                <div className="rounded-2xl border border-[#996039]/25 bg-[#FBF1DE] p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#996039]" />
                    <h4 className="text-xs font-black text-[#2F1D12]">
                      {isAr ? "مجموعة الشيف المستقبلية (عرض تعريفي)" : "Future Chef Kit (Preview Schema)"}
                    </h4>
                  </div>
                  <img
                    src={LITTLE_CHEF_MEDIA.chefKit}
                    alt={isAr ? "مجموعة أدوات الشيف الصغير" : "Kraft box, chef hat, apron and recipe cards"}
                    className="h-44 w-full rounded-xl object-cover"
                  />
                  <ul className="grid grid-cols-1 gap-1.5 text-[11px]">
                    {FUTURE_CHEF_KIT_ITEMS.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 border border-[#996039]/15"
                      >
                        <span className="font-bold text-[#2F1D12]">
                          {isAr ? item.titleAr : item.titleEn}
                        </span>
                        <span className="text-[10px] font-semibold text-[#6B4E38]">
                          {isAr ? "قريباً" : "Planned"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* PAGE 3: INTERACTIVE KITCHEN (GAME + BUILDER + CERTIFICATE) */}
          {shouldRenderSection("kitchen") && (
            <section className="space-y-4">
              {enableChallenge && (
                <PizzaRestaurantChallenge
                  isAr={isAr}
                  defaultDurationSeconds={challengeDuration}
                  onScoreUpdate={handleChallengeUpdate}
                />
              )}
              {enableBuilder && (
                <MySignaturePizzaBuilder
                  isAr={isAr}
                  restaurantName={restaurantName}
                  onPizzaNameChange={(name) => setSignaturePizzaName(name)}
                />
              )}
              {enableCertificate && (
                <ChefCertificateCard
                  isAr={isAr}
                  defaultGuestName={guestName}
                  restaurantName={restaurantName}
                  occasionTitle={eventTitle}
                  signaturePizzaName={signaturePizzaName}
                  challengeSummary={challengeSummary}
                  dateLabel={dateDisplay}
                />
              )}
            </section>
          )}

          {/* PAGE 4: DETAILS, MECHANICAL TIMER & MAP */}
          {shouldRenderSection("details") && (
            <section className="rounded-3xl border border-[#996039]/25 bg-white p-5 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-dashed border-[#996039]/30 pb-2">
                <span className="text-[11px] font-black text-[#D93628]">
                  {isAr ? "صفحة 04 · الموعد والموقع" : "Page 04 · When & Where"}
                </span>
                <Clock className="w-4 h-4 text-[#246B43]" />
              </div>

              {/* Mechanical Kitchen Timer Countdown */}
              <div
                data-testid="kitchen-timer-countdown"
                className="rounded-3xl border-4 border-[#996039] bg-[#FBF1DE] p-4 text-center shadow-inner"
              >
                <p className="text-[10px] font-black uppercase tracking-widest text-[#996039]">
                  {isAr ? "مؤقت المطبخ" : "Kitchen Timer"} · {timezone || "Asia/Riyadh"}
                </p>
                {countdown.expired ? (
                  <p className="mt-2 text-lg font-black text-[#D93628]">
                    {expiredMessage}
                  </p>
                ) : (
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {[
                      { val: countdown.days, label: isAr ? "يوم" : "D" },
                      { val: countdown.hours, label: isAr ? "ساعة" : "H" },
                      { val: countdown.minutes, label: isAr ? "دقيقة" : "M" },
                      { val: countdown.seconds, label: isAr ? "ثانية" : "S" },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="rounded-2xl border border-[#2F1D12]/15 bg-white py-2 shadow-sm"
                      >
                        <p className="text-xl font-black text-[#D93628] tabular-nums">
                          {String(unit.val).padStart(2, "0")}
                        </p>
                        <p className="text-[10px] font-bold text-[#6B4E38]">{unit.label}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <img
                src={LITTLE_CHEF_MEDIA.restaurant}
                alt={isAr ? "صالة المطعم الإيطالي" : "Rustic Italian dining room"}
                className="h-44 w-full rounded-2xl object-cover shadow"
              />

              <div className="space-y-1.5 text-xs">
                <p className="font-black text-[#2F1D12] text-sm">{venueName}</p>
                {addressText && <p className="text-[#6B4E38] font-medium">{addressText}</p>}
                <p className="text-[#246B43] font-bold">
                  {dateDisplay}
                  {timeDisplay ? ` · ${timeDisplay}` : ""}
                </p>
                {(notesAr || notesEn) && (
                  <p className="text-[11px] text-[#6B4E38] pt-1">
                    {isAr ? notesAr : notesEn}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={resolvedMapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#246B43] px-3 py-2.5 text-xs font-black text-white"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {isAr ? "افتح في الخرائط" : "Open Maps"}
                </a>
                <button
                  type="button"
                  onClick={handleShareInvite}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#996039]/30 bg-[#FFF3DC] px-3 py-2.5 text-xs font-bold text-[#2F1D12]"
                >
                  {shareCopied ? <Check className="w-3.5 h-3.5 text-[#246B43]" /> : <Share2 className="w-3.5 h-3.5" />}
                  {shareCopied ? (isAr ? "تم النسخ" : "Copied") : isAr ? "مشاركة" : "Share"}
                </button>
              </div>
              <AddToCalendar
                title={eventTitle}
                description={inviteMessage}
                location={addressText || venueName}
                startDateTime={eventDateState}
                primaryColor={primaryColor}
              />
            </section>
          )}

          {/* PAGE 5: TABLE RESERVATION RSVP + RECEIPT */}
          {shouldRenderSection("rsvp") && (
            <section
              data-testid="little-chef-rsvp"
              className="rounded-3xl border border-[#996039]/25 bg-[#FBF1DE] p-5 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-dashed border-[#996039]/30 pb-2">
                <span className="text-[11px] font-black text-[#D93628]">
                  {isAr ? "صفحة 05 · حجز الطاولة" : "Page 05 · Table RSVP"}
                </span>
                <Receipt className="w-4 h-4 text-[#246B43]" />
              </div>

              {!rsvpReceipt ? (
                <form onSubmit={handleRsvpSubmit} className="space-y-3 text-xs">
                  <input
                    type="text"
                    required
                    value={rsvpGuestName}
                    onChange={(e) => setRsvpGuestName(e.target.value)}
                    placeholder={isAr ? "اسم الضيف الكريم" : "Guest name"}
                    className="w-full rounded-xl border border-[#996039]/30 bg-white px-3 py-2.5 font-semibold text-[#2F1D12] outline-none focus:border-[#D93628]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRsvpStatus("CONFIRMED")}
                      className={`rounded-xl border px-3 py-2.5 font-black transition ${
                        rsvpStatus === "CONFIRMED"
                          ? "border-[#246B43] bg-[#246B43] text-white"
                          : "border-[#996039]/25 bg-white text-[#2F1D12]"
                      }`}
                    >
                      {isAr ? "تأكيد الحضور" : "Attending"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRsvpStatus("DECLINED")}
                      className={`rounded-xl border px-3 py-2.5 font-black transition ${
                        rsvpStatus === "DECLINED"
                          ? "border-[#996039] bg-[#996039] text-white"
                          : "border-[#996039]/25 bg-white text-[#2F1D12]"
                      }`}
                    >
                      {isAr ? "أعتذر عن الحضور" : "Unable to attend"}
                    </button>
                  </div>
                  {rsvpStatus === "CONFIRMED" && (
                    <label className="flex items-center justify-between rounded-xl border border-[#996039]/25 bg-white px-3 py-2">
                      <span className="font-bold text-[#2F1D12]">
                        {isAr ? "عدد المرافقين" : "Companions"}
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={10}
                        value={rsvpCompanions}
                        onChange={(e) => setRsvpCompanions(Math.max(0, Number(e.target.value) || 0))}
                        className="w-16 rounded-lg border border-[#996039]/30 px-2 py-1 text-center font-black tabular-nums"
                      />
                    </label>
                  )}
                  <textarea
                    rows={2}
                    value={rsvpNotes}
                    onChange={(e) => setRsvpNotes(e.target.value)}
                    placeholder={isAr ? "ملاحظة أو تهنئة (اختياري)" : "Note or wish (optional)"}
                    className="w-full rounded-xl border border-[#996039]/30 bg-white px-3 py-2 font-medium text-[#2F1D12] outline-none"
                  />
                  <label className="flex items-center justify-between rounded-xl border border-[#246B43]/25 bg-white px-3 py-2">
                    <span className="font-bold text-[#246B43]">
                      {isAr ? "إضافة تفضيل غذائي / حساسية (اختياري)" : "Add optional dietary preference"}
                    </span>
                    <input
                      type="checkbox"
                      checked={dietaryEnabled}
                      onChange={(e) => setDietaryEnabled(e.target.checked)}
                      className="h-4 w-4 accent-[#246B43]"
                    />
                  </label>
                  {dietaryEnabled && (
                    <input
                      type="text"
                      value={dietaryNote}
                      onChange={(e) => setDietaryNote(e.target.value)}
                      placeholder={isAr ? "مثال: بدون مكسرات / بدون غلوتين" : "e.g. Nut-free / Gluten-free"}
                      className="w-full rounded-xl border border-[#246B43]/30 bg-white px-3 py-2 font-semibold text-[#2F1D12] outline-none"
                    />
                  )}
                  <button
                    type="submit"
                    className="w-full rounded-2xl bg-[#D93628] px-4 py-3 text-sm font-black text-white shadow hover:bg-[#B82A1E] transition"
                  >
                    {isAr ? "تأكيد حجز الطاولة" : "Confirm Table Reservation"}
                  </button>
                  {isPreview && (
                    <p className="text-[10px] text-[#6B4E38] text-center">
                      {isAr
                        ? "ملاحظة: في وضع المعاينة، يُحفظ تأكيد الحجز محلياً داخل المتصفح فقط."
                        : "Note: In preview mode, reservation confirmation is shown locally only."}
                    </p>
                  )}
                </form>
              ) : (
                <div
                  data-testid="rsvp-digital-receipt"
                  className="rounded-2xl border-2 border-dashed border-[#246B43] bg-white p-4 text-center space-y-2 shadow-sm"
                >
                  <CheckCircle2 className="mx-auto w-9 h-9 text-[#246B43]" />
                  <p className="text-xs font-black text-[#246B43]">
                    {isAr ? "تمت طباعة إيصال حجز الطاولة" : "Digital Reservation Receipt"}
                  </p>
                  <p className="text-sm font-black text-[#2F1D12]">{rsvpReceipt.name}</p>
                  <p className="text-xs font-bold text-[#6B4E38]">
                    {rsvpReceipt.status === "CONFIRMED"
                      ? isAr
                        ? `حضور مؤكد · المرافقون: ${rsvpReceipt.companions}`
                        : `Confirmed · Companions: ${rsvpReceipt.companions}`
                      : isAr
                        ? "تم تسجيل الاعتذار"
                        : "Decline recorded"}
                  </p>
                  {rsvpReceipt.dietary && (
                    <p className="text-[11px] font-semibold text-[#996039]">
                      {isAr ? `ملاحظة غذائية: ${rsvpReceipt.dietary}` : `Dietary: ${rsvpReceipt.dietary}`}
                    </p>
                  )}
                  <p className="text-[10px] font-mono text-[#6B4E38]">
                    {rsvpReceipt.code} · {rsvpReceipt.time}
                  </p>
                  <div className="flex justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(rsvpReceipt.code).catch(() => {});
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#996039]/25 px-3 py-1.5 text-[11px] font-bold text-[#2F1D12]"
                    >
                      <Copy className="w-3 h-3" />
                      {isAr ? "نسخ الرقم" : "Copy Code"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRsvpReceipt(null)}
                      className="rounded-xl bg-[#FFF3DC] px-3 py-1.5 text-[11px] font-bold text-[#6B4E38]"
                    >
                      {isAr ? "تعديل" : "Edit"}
                    </button>
                  </div>
                </div>
              )}

              {(closingMessageAr || closingMessageEn) && (
                <p className="pt-2 text-center text-xs font-semibold text-[#6B4E38]">
                  {isAr ? closingMessageAr : closingMessageEn}
                </p>
              )}
            </section>
          )}

          {/* Paged navigation arrows */}
          {viewMode === "paged" && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={pageIdx <= 0}
                onClick={() => setPageIdx((prev) => Math.max(0, prev - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-[#996039]/30 bg-white px-3 py-2 text-xs font-bold text-[#2F1D12] disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
                {isAr ? "السابق" : "Prev"}
              </button>
              <span className="text-[11px] font-black text-[#6B4E38] tabular-nums">
                {pageIdx + 1} / {visiblePages.length}
              </span>
              <button
                type="button"
                disabled={pageIdx >= visiblePages.length - 1}
                onClick={() => setPageIdx((prev) => Math.min(visiblePages.length - 1, prev + 1))}
                className="inline-flex items-center gap-1 rounded-xl bg-[#246B43] px-3 py-2 text-xs font-black text-white disabled:opacity-40"
              >
                {isAr ? "التالي" : "Next"}
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Footer replay */}
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setBoxOpen(false);
                setStage("box");
              }}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#6B4E38] hover:text-[#D93628]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isAr ? "إعادة عرض افتتاحية العلبة والفيديو" : "Replay box opening & video"}
            </button>
          </div>
        </div>
      )}

      {/* LIVE EDITOR DRAWER */}
      {showEditor && (
        <div
          data-testid="little-chef-editor-drawer"
          className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-[480px] max-h-[82vh] overflow-y-auto rounded-t-3xl border-t-4 border-[#D93628] bg-[#FFF3DC] p-5 shadow-2xl space-y-3 text-xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-[#2F1D12]">
              {isAr ? "محرر دعوة الشيف الصغير" : "Little Chef Live Editor"}
            </h3>
            <button
              type="button"
              onClick={() => setShowEditor(false)}
              className="rounded-full bg-white p-1.5 text-[#2F1D12]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold text-[#6B4E38]">{isAr ? "اسم الطفل" : "Child name"}</span>
              <input
                type="text"
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                className="w-full rounded-xl border border-[#996039]/30 bg-white px-2.5 py-1.5 font-semibold"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-[#6B4E38]">{isAr ? "العمر" : "Age"}</span>
              <div className="flex gap-1">
                <input
                  type="text"
                  value={childAge}
                  onChange={(e) => setChildAge(e.target.value)}
                  className="w-full rounded-xl border border-[#996039]/30 bg-white px-2.5 py-1.5 font-semibold"
                />
                <button
                  type="button"
                  onClick={() => setHideAge((prev) => !prev)}
                  title={isAr ? "إخفاء أو إظهار العمر" : "Hide/Show age"}
                  className="rounded-xl border border-[#996039]/30 bg-white px-2"
                >
                  {hideAge ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-bold text-[#6B4E38]">{isAr ? "اسم المطعم" : "Restaurant name"}</span>
            <input
              type="text"
              value={restaurantName}
              onChange={(e) => setRestaurantName(e.target.value)}
              className="w-full rounded-xl border border-[#996039]/30 bg-white px-2.5 py-1.5 font-semibold"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-bold text-[#6B4E38]">{isAr ? "عنوان المناسبة" : "Event title"}</span>
            <input
              type="text"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              className="w-full rounded-xl border border-[#996039]/30 bg-white px-2.5 py-1.5 font-semibold"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-bold text-[#6B4E38]">{isAr ? "رسالة الدعوة" : "Invite message"}</span>
            <textarea
              rows={2}
              value={inviteMessage}
              onChange={(e) => setInviteMessage(e.target.value)}
              className="w-full rounded-xl border border-[#996039]/30 bg-white px-2.5 py-1.5 font-medium"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold text-[#6B4E38]">{isAr ? "اسم الضيف" : "Guest name"}</span>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full rounded-xl border border-[#996039]/30 bg-white px-2.5 py-1.5 font-semibold"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-[#6B4E38]">{isAr ? "المكان" : "Venue"}</span>
              <input
                type="text"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                className="w-full rounded-xl border border-[#996039]/30 bg-white px-2.5 py-1.5 font-semibold"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-bold text-[#6B4E38]">{isAr ? "التاريخ والوقت" : "Date & Time"}</span>
              <input
                type="datetime-local"
                value={eventDateState.slice(0, 16)}
                onChange={(e) => setEventDateState(e.target.value)}
                className="w-full rounded-xl border border-[#996039]/30 bg-white px-2 py-1.5 font-semibold"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-[#6B4E38]">{isAr ? "رابط الخريطة" : "Map URL"}</span>
              <input
                type="url"
                value={customMapUrl}
                onChange={(e) => setCustomMapUrl(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="w-full rounded-xl border border-[#996039]/30 bg-white px-2 py-1.5 font-semibold"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-bold text-[#6B4E38]">
              {isAr ? "رسالة انتهاء المؤقت" : "Timer reached message"}
            </span>
            <input
              type="text"
              value={expiredMessage}
              onChange={(e) => setExpiredMessage(e.target.value)}
              className="w-full rounded-xl border border-[#996039]/30 bg-white px-2.5 py-1.5 font-semibold"
            />
          </label>

          {/* Local media previews */}
          <div className="grid grid-cols-2 gap-2">
            <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#996039] bg-white px-2 py-2 font-bold text-[#2F1D12]">
              <Upload className="w-3.5 h-3.5" />
              {isAr ? "تغيير صورة الغلاف" : "Cover image"}
              <input type="file" accept="image/*" onChange={handleLocalImageUpload} className="hidden" />
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#996039] bg-white px-2 py-2 font-bold text-[#2F1D12]">
              <Upload className="w-3.5 h-3.5" />
              {isAr ? "تغيير الفيديو (معاينة)" : "Video preview"}
              <input type="file" accept="video/*" onChange={handleLocalVideoUpload} className="hidden" />
            </label>
          </div>
          <p className="text-[10px] text-[#6B4E38]">
            {isAr
              ? "رفع الفيديو محلي للمعاينة فقط حالياً؛ يدعم الخادم رفع صور PNG/JPG/WebP حتى 3 MB."
              : "Video upload is local preview only; backend upload endpoint supports PNG/JPG/WebP up to 3 MB."}
          </p>

          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-[#996039]/20">
              <span className="font-bold">{isAr ? "لون الطماطم" : "Primary"}</span>
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="h-6 w-8 rounded border-0"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-[#996039]/20">
              <span className="font-bold">{isAr ? "لون الريحان" : "Accent"}</span>
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-6 w-8 rounded border-0"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <label className="flex items-center justify-between rounded-xl bg-white px-2.5 py-2 border border-[#996039]/20">
              <span>{isAr ? "تحدي المطعم" : "Pizza game"}</span>
              <input
                type="checkbox"
                checked={enableChallenge}
                onChange={(e) => setEnableChallenge(e.target.checked)}
                className="accent-[#246B43]"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-white px-2.5 py-2 border border-[#996039]/20">
              <span>{isAr ? "صانع البيتزا" : "Builder"}</span>
              <input
                type="checkbox"
                checked={enableBuilder}
                onChange={(e) => setEnableBuilder(e.target.checked)}
                className="accent-[#246B43]"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-white px-2.5 py-2 border border-[#996039]/20">
              <span>{isAr ? "شهادة الشيف" : "Certificate"}</span>
              <input
                type="checkbox"
                checked={enableCertificate}
                onChange={(e) => setEnableCertificate(e.target.checked)}
                className="accent-[#246B43]"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-white px-2.5 py-2 border border-[#996039]/20">
              <span>{isAr ? "عرض الطقم" : "Chef kit"}</span>
              <input
                type="checkbox"
                checked={enableKitPreview}
                onChange={(e) => setEnableKitPreview(e.target.checked)}
                className="accent-[#246B43]"
              />
            </label>
          </div>

          <label className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-[#996039]/20">
            <span className="font-bold">{isAr ? "مدة التحدي (ثانية)" : "Challenge timer (sec)"}</span>
            <input
              type="number"
              min={15}
              max={120}
              value={challengeDuration}
              onChange={(e) => setChallengeDuration(Math.max(15, Math.min(120, Number(e.target.value) || 30)))}
              className="w-16 rounded-lg border border-[#996039]/30 px-2 py-1 text-center font-black tabular-nums"
            />
          </label>
        </div>
      )}

      {/* Bottom checkered trim */}
      <div aria-hidden="true" className="h-2.5 w-full" style={CHECKER_STYLE} />
    </div>
  );
}
