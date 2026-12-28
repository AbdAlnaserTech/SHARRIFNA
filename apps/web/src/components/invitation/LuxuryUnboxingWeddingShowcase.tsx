"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Calendar,
  Clock,
  CheckCircle2,
  QrCode,
  RotateCcw,
  Copy,
  Check,
  Share2,
  X,
  Users,
  Heart,
  Play,
  Square,
  MapPin,
  Navigation,
  Volume2,
  VolumeX,
  Gift,
  Lock,
  Unlock,
  Mail,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface LuxuryUnboxingWeddingShowcaseProps {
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
  eventDate: string;
  dateStrAr?: string;
  dateStrEn?: string;
  timeStrAr?: string;
  timeStrEn?: string;
  accentColor?: string;
  customPhotoUrl?: string | null;
  heroVideoUrl?: string | null;
  fontFamilyCss?: string;
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

interface BoxCard {
  id: string;
  src: string;
  labelAr: string;
  labelEn: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}

const UNBOX_ASSETS = {
  boxClosed: "/images/templates/luxury-unboxing-wedding/unbox-box-closed.webp",
  handsOpening: "/images/templates/luxury-unboxing-wedding/unbox-hands-opening.webp",
  coupleBox: "/images/templates/luxury-unboxing-wedding/unbox-couple-box.webp",
  brideIvory: "/images/templates/luxury-unboxing-wedding/unbox-bride-ivory.webp",
  groomTuxedo: "/images/templates/luxury-unboxing-wedding/unbox-groom-tuxedo.webp",
  flatlayRings: "/images/templates/luxury-unboxing-wedding/unbox-flatlay-rings.webp",
  receptionTable: "/images/templates/luxury-unboxing-wedding/unbox-reception-table.webp",
  suiteFlatlay: "/images/templates/luxury-unboxing-wedding/unbox-suite-flatlay.webp",
} as const;

const BOX_STORY_CARDS: BoxCard[] = [
  {
    id: "bride",
    src: UNBOX_ASSETS.brideIvory,
    labelAr: "بطاقة 01",
    labelEn: "Card 01",
    titleAr: "أناقة الساتان العاجي",
    titleEn: "Ivory Satin Grace",
    subAr: "إطلالة هادئة تحت أقواس الحجر الدافئ والضوء الطبيعي.",
    subEn: "Minimalist satin couture bathed in warm limestone daylight.",
  },
  {
    id: "groom",
    src: UNBOX_ASSETS.groomTuxedo,
    labelAr: "بطاقة 02",
    labelEn: "Card 02",
    titleAr: "إطلالة العريس باللون العاجي",
    titleEn: "The Groom’s Keepsake",
    subAr: "بدلة توكسيدو عاجية وتفاصيل سوداء أنيقة بجانب علبة الدعوة.",
    subEn: "Ivory shawl-collar tuxedo paired with the ribboned linen box.",
  },
  {
    id: "opening",
    src: UNBOX_ASSETS.handsOpening,
    labelAr: "بطاقة 03",
    labelEn: "Card 03",
    titleAr: "لحظة كسر الختم الشمعي",
    titleEn: "Unwrapping the Seal",
    subAr: "شريط الساتان الشامباني ينفك برفق ليكشف تفاصيل الليلة.",
    subEn: "Untying the satin bow and breaking the champagne wax seal.",
  },
];

function computeTimeLeft(targetIso: string) {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function LuxuryUnboxingWeddingShowcase({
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
  cityAr = "الرياض، المملكة العربية السعودية",
  cityEn = "Riyadh, Saudi Arabia",
  eventDate,
  dateStrAr = "الخميس، 9 سبتمبر 2027 م",
  dateStrEn = "September 9, 2027",
  timeStrAr = "8:00 مساءً",
  timeStrEn = "8:00 PM",
  accentColor = "#C5A265",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_luxury_unboxing_wedding.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: LuxuryUnboxingWeddingShowcaseProps) {
  const isAr = locale === "ar";
  const effectiveHeadline = isAr ? headlineAr : headlineEn;
  const effectiveHosts = isAr ? hostsAr : hostsEn;
  const effectivePoem = isAr ? poemAr : poemEn;
  const effectiveVenue = isAr ? venueAr : venueEn;
  const effectiveCity = isAr ? cityAr : cityEn;
  const effectiveDateStr = isAr ? dateStrAr : dateStrEn;
  const effectiveTimeStr = isAr ? timeStrAr : timeStrEn;
  const heroPrimaryPhoto = customPhotoUrl || UNBOX_ASSETS.coupleBox;

  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<"closed" | "video" | "opened">("closed");
  const [lidOpen, setLidOpen] = useState(false);
  const [mapUnsealed, setMapUnsealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [videoMuted, setVideoMuted] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<BoxCard | null>(null);

  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<"ATTENDING" | "DECLINED">("ATTENDING");
  const [guestCount, setGuestCount] = useState(2);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [replyCode, setReplyCode] = useState("LUX-2027-009");

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);

  useEffect(() => {
    setMounted(true);
    setTimeLeft(computeTimeLeft(eventDate));
    const timer = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(eventDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [eventDate]);

  const stopAudio = useCallback(() => {
    oscNodesRef.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore stopped oscillator
      }
    });
    oscNodesRef.current = [];
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setAudioPlaying(false);
  }, []);

  const toggleAudio = useCallback(() => {
    if (audioPlaying) {
      stopAudio();
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const gain = ctx.createGain();
      gain.gain.value = 0.02;
      gain.connect(ctx.destination);
      const freqs = [261.63, 329.63, 392.0, 523.25];
      oscNodesRef.current = freqs.map((freq) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;
        osc.connect(gain);
        osc.start();
        return osc;
      });
      setAudioPlaying(true);
    } catch {
      setAudioPlaying(false);
    }
  }, [audioPlaying, stopAudio]);

  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);

  const handleOpenBox = () => {
    setLidOpen(true);
    window.setTimeout(() => {
      if (heroVideoUrl) {
        setStage("video");
        window.setTimeout(() => {
          videoRef.current?.play().catch(() => undefined);
        }, 60);
      } else {
        setStage("opened");
      }
    }, 520);
  };

  const handleReplay = () => {
    setStage("video");
    window.setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => undefined);
      }
    }, 60);
  };

  const handleCopy = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      window.setTimeout(() => setter(false), 2200);
    } catch {
      setter(false);
    }
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = ((guestName.trim().length * 23 + guestCount * 11 + 9) % 899) + 100;
    setReplyCode(`LUX-2027-${num}`);
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  const shareUrl = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/luxury-unboxing-wedding";
  const mapsQuery = encodeURIComponent(`${effectiveVenue}, ${effectiveCity}`);
  const isTablet = viewportMode === "tablet";
  const shellMaxWidth = isTablet ? "max-w-[740px]" : "max-w-[440px]";

  const themeVars = {
    "--lu-gold": accentColor || "#C5A265",
    "--lu-ivory": "#F6F1E9",
    "--lu-beige": "#DDD0BE",
    "--lu-taupe": "#8C7A68",
    "--lu-ink": "#181512",
    fontFamily: fontFamilyCss || "var(--font-amiri), var(--font-cairo), serif",
  } as React.CSSProperties;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={themeVars}
      className={`relative mx-auto w-full ${shellMaxWidth} overflow-hidden rounded-[26px] border border-[#C5A265]/40 bg-[#F6F1E9] text-[#181512] shadow-[0_30px_80px_rgba(24,21,18,0.22)]`}
    >
      <style>{`
        @keyframes luRibbonDrift {
          0%, 100% { transform: translateX(-8%) rotate(-2deg); }
          50% { transform: translateX(8%) rotate(2deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .lu-ribbon { animation: none !important; }
          .lu-lid { transition: none !important; }
        }
        .lu-ribbon { animation: luRibbonDrift 7s ease-in-out infinite; }
      `}</style>

      {/* Top Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            aria-label={isAr ? "تشغيل أو كتم الصوت" : "Toggle ambient audio"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#181512]/20 bg-[#F6F1E9]/85 text-[#181512] backdrop-blur-md"
          >
            {audioPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          {stage === "opened" && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#181512]/20 bg-[#F6F1E9]/85 px-3 text-[11px] font-semibold text-[#181512] backdrop-blur-md"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#9A7B47]" />
              <span>{isAr ? "إعادة الفتح" : "Replay"}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto h-9 rounded-full border border-[#181512]/20 bg-[#F6F1E9]/85 px-3 text-[11px] font-semibold tracking-wider text-[#181512] backdrop-blur-md"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* 1. OPENING SCREEN: Closed Luxury Box + Video */}
      {stage === "closed" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-between overflow-hidden bg-[#EAE2D6] px-6 py-16 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={UNBOX_ASSETS.boxClosed}
              playsInline
              autoPlay
              loop
              muted
              className="absolute inset-0 h-full w-full object-cover opacity-85"
            />
          ) : (
            <img
              src={UNBOX_ASSETS.boxClosed}
              alt={isAr ? "صندوق الدعوة الفاخر المغلق" : "Closed luxury invitation box"}
              className="absolute inset-0 h-full w-full object-cover opacity-90"
            />
          )}

          {/* Sliding Box Lid Overlay with Ribbon & Wax Seal */}
          <div
            className={`lu-lid pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#F1EAE0]/40 backdrop-blur-[2px] transition-all duration-700 ${
              lidOpen ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"
            }`}
          >
            {/* Satin Ribbon Cross */}
            <div className="absolute inset-y-0 left-1/2 w-10 -translate-x-1/2 bg-gradient-to-r from-[#C8B8A3] via-[#EDE3D5] to-[#BFA88B] opacity-75 shadow-sm" />
            <div className="absolute inset-x-0 top-1/2 h-10 -translate-y-1/2 bg-gradient-to-b from-[#C8B8A3] via-[#EDE3D5] to-[#BFA88B] opacity-75 shadow-sm" />
          </div>

          <div className="relative z-20 mt-6 space-y-2">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#181512]/25 bg-[#F6F1E9]/85 px-4 py-1 text-[10px] font-bold tracking-[0.26em] text-[#181512] uppercase backdrop-blur-sm">
              <Gift className="h-3.5 w-3.5 text-[#9A7B47]" />
              <span>{isAr ? "إصدار صندوق الدعوة الفاخر" : "Bespoke Unboxing Suite"}</span>
            </p>
            <h1 className="text-3xl font-bold tracking-wide text-[#181512] drop-shadow-[0_2px_10px_rgba(255,255,255,0.9)]">
              {isAr ? "صندوق الدعوة الملكي" : "Luxury Unboxing"}
            </h1>
          </div>

          {/* Interactive Wax-Seal Open Trigger */}
          <div className="relative z-20 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={handleOpenBox}
              className="group relative flex h-32 w-32 flex-col items-center justify-center gap-1.5 rounded-full border-2 border-[#C5A265] bg-[radial-gradient(circle_at_30%_30%,#E9D4AF_0%,#C5A265_55%,#8E6E3B_100%)] text-[#181512] shadow-[0_16px_45px_rgba(24,21,18,0.35)] transition duration-300 hover:scale-105"
            >
              <Play className="h-6 w-6 fill-[#181512]" />
              <span className="text-[11px] font-bold leading-tight">
                {isAr ? "افتح الدعوة" : "Open the\nInvitation"}
              </span>
            </button>
            <p className="rounded-full bg-[#F6F1E9]/80 px-4 py-1 text-xs font-medium text-[#181512] backdrop-blur-sm">
              {isAr ? "اكسر الختم الشمعي وافتح الصندوق" : "Untie the satin ribbon & lift the lid"}
            </p>
          </div>

          <div className="relative z-20 rounded-2xl border border-[#181512]/15 bg-[#F6F1E9]/85 px-6 py-3 backdrop-blur-md">
            <p className="text-lg font-bold text-[#181512]">{effectiveHeadline}</p>
            <p className="text-[11px] tracking-widest text-[#8C7A68] uppercase">{effectiveDateStr}</p>
          </div>
        </section>
      )}

      {/* 2. VIDEO UNBOXING REVEAL */}
      {stage === "video" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-end overflow-hidden bg-[#181512]">
          {heroVideoUrl && (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={UNBOX_ASSETS.handsOpening}
              playsInline
              autoPlay
              muted={videoMuted}
              onEnded={() => setStage("opened")}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#181512]/85 via-transparent to-[#181512]/25" />

          <div className="relative z-20 flex w-full items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => {
                const next = !videoMuted;
                setVideoMuted(next);
                if (videoRef.current) videoRef.current.muted = next;
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F6F1E9]/40 bg-[#181512]/70 px-3.5 py-2 text-xs text-[#F6F1E9] backdrop-blur-md"
            >
              {videoMuted ? <VolumeX className="h-3.5 w-3.5 text-[#C5A265]" /> : <Volume2 className="h-3.5 w-3.5 text-[#C5A265]" />}
              <span>{videoMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                videoRef.current?.pause();
                setStage("opened");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F1E9] px-4 py-2 text-xs font-bold text-[#181512]"
            >
              <Square className="h-3 w-3 fill-[#181512]" />
              <span>{isAr ? "ادخل الصندوق" : "View Suite"}</span>
            </button>
          </div>
        </section>
      )}

      {/* 3. OPENED LUXURY PRODUCT CAMPAIGN */}
      {stage === "opened" && (
        <main className="bg-[#F6F1E9]">
          {/* HERO: Luxury Product Campaign */}
          <section className="px-5 pt-16 pb-10 text-center">
            <p className="text-[10px] font-bold tracking-[0.32em] text-[#8C7A68] uppercase">
              {isAr ? titleAr : titleEn}
            </p>
            <h2 className="mt-2 text-4xl font-bold tracking-tight text-[#181512]">
              {effectiveHeadline}
            </h2>
            <p className="mt-1 text-xs text-[#8C7A68]">{effectiveHosts}</p>

            <div className="relative mx-auto mt-6 overflow-hidden rounded-[6px] border border-[#181512]/15 bg-white p-2.5 shadow-[0_22px_50px_rgba(24,21,18,0.12)]">
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <img
                  src={heroPrimaryPhoto}
                  alt={effectiveHeadline}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="flex items-center justify-between border-t border-[#DDD0BE] px-2 pt-3 pb-1 text-[10px] font-semibold tracking-[0.2em] text-[#8C7A68] uppercase">
                <span>{effectiveDateStr}</span>
                <span>{effectiveCity}</span>
              </div>
            </div>

            <blockquote className="mx-auto mt-6 max-w-sm text-sm leading-relaxed text-[#4E453B]">
              {effectivePoem}
            </blockquote>
          </section>

          {/* STORY: Premium Invitation Cards Placed Inside the Box */}
          <section className="bg-[#EAE1D3] px-5 py-10">
            <div className="mb-6 text-center">
              <p className="text-[10px] font-bold tracking-[0.28em] text-[#8C7A68] uppercase">
                {isAr ? "داخل صندوق الساتان" : "Inside the Satin Box"}
              </p>
              <h3 className="mt-1 text-2xl font-bold text-[#181512]">
                {isAr ? "بطاقات الحكاية" : "Keepsake Story Cards"}
              </h3>
            </div>

            <div className="space-y-5">
              {BOX_STORY_CARDS.map((card) => (
                <article
                  key={card.id}
                  className="overflow-hidden rounded-[12px] border border-[#C5A265]/40 bg-[#FAF7F2] p-2.5 shadow-[0_14px_35px_rgba(24,21,18,0.08)]"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxItem(card)}
                    className="grid w-full grid-cols-5 items-center gap-3 text-start"
                  >
                    <div className="col-span-2 aspect-[3/4] overflow-hidden rounded-[8px]">
                      <img
                        src={card.src}
                        alt={isAr ? card.titleAr : card.titleEn}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div className="col-span-3 space-y-1.5 pe-2">
                      <span className="inline-block border-b border-[#C5A265] pb-0.5 text-[10px] font-bold tracking-[0.2em] text-[#9A7B47] uppercase">
                        {isAr ? card.labelAr : card.labelEn}
                      </span>
                      <h4 className="text-base font-bold text-[#181512]">
                        {isAr ? card.titleAr : card.titleEn}
                      </h4>
                      <p className="text-xs leading-relaxed text-[#6E6052]">
                        {isAr ? card.subAr : card.subEn}
                      </p>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          </section>

          {/* COUNTDOWN: Engraved Gold Pocket-Watch */}
          <section className="px-5 py-10 text-center">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#8C7A68] uppercase">
              {isAr ? "ساعة الجيب الذهبية" : "Engraved Pocket Watch"}
            </p>
            <div className="relative mx-auto mt-5 flex h-64 w-64 flex-col items-center justify-center rounded-full border-[6px] border-[#C5A265] bg-[#FAF7F2] shadow-[0_18px_45px_rgba(24,21,18,0.16),inset_0_0_24px_rgba(197,162,101,0.25)]">
              {/* Pocket Watch Crown */}
              <span className="absolute -top-4 h-4 w-7 rounded-t-md border-2 border-[#C5A265] bg-[#E8D5B4]" />
              <div className="absolute inset-2.5 rounded-full border border-dashed border-[#C5A265]/60" />

              <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                {[
                  { v: mounted ? timeLeft.days : 0, l: isAr ? "يوم" : "Days" },
                  { v: mounted ? timeLeft.hours : 0, l: isAr ? "ساعة" : "Hrs" },
                  { v: mounted ? timeLeft.minutes : 0, l: isAr ? "دقيقة" : "Min" },
                  { v: mounted ? timeLeft.seconds : 0, l: isAr ? "ثانية" : "Sec" },
                ].map((unit) => (
                  <div key={unit.l} className="flex flex-col items-center">
                    <span className="font-sans text-3xl font-bold tabular-nums text-[#181512]">
                      {String(unit.v).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] font-semibold tracking-widest text-[#9A7B47] uppercase">
                      {unit.l}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <AddToCalendar
                title={`${effectiveHeadline} — ${isAr ? titleAr : titleEn}`}
                description={effectivePoem}
                location={`${effectiveVenue}, ${effectiveCity}`}
                startDateTime={eventDate}
                primaryColor="#181512"
              />
            </div>
          </section>

          {/* EVENT DETAILS: Blind-Embossed Invitation Card */}
          <section className="px-5 py-6">
            <div className="rounded-[10px] border border-[#DDD0BE] bg-[#FCFBF8] p-6 shadow-[inset_0_2px_6px_rgba(255,255,255,0.9),0_14px_32px_rgba(24,21,18,0.08)]">
              <div className="border-2 border-[#DDD0BE] p-5 text-center">
                <p className="text-[10px] font-bold tracking-[0.28em] text-[#9A7B47] uppercase">
                  {isAr ? "البطاقة المحفورة" : "Embossed Invitation"}
                </p>
                <h3 className="mt-1 text-xl font-bold text-[#181512]">{effectiveHeadline}</h3>
                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between border-b border-dashed border-[#DDD0BE] pb-2">
                    <dt className="inline-flex items-center gap-1.5 text-[#8C7A68]">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{isAr ? "التاريخ" : "Date"}</span>
                    </dt>
                    <dd className="font-bold">{effectiveDateStr}</dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-dashed border-[#DDD0BE] pb-2">
                    <dt className="inline-flex items-center gap-1.5 text-[#8C7A68]">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{isAr ? "الوقت" : "Time"}</span>
                    </dt>
                    <dd className="font-bold">{effectiveTimeStr}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="inline-flex items-center gap-1.5 text-[#8C7A68]">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{isAr ? "المكان" : "Venue"}</span>
                    </dt>
                    <dd className="text-end font-bold">{effectiveVenue}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </section>

          {/* MAP: Sealed Location Card that Opens on Click */}
          <section className="px-5 py-8">
            <div className="overflow-hidden rounded-[16px] border border-[#C5A265]/45 bg-white shadow-[0_14px_35px_rgba(24,21,18,0.08)]">
              <button
                type="button"
                onClick={() => setMapUnsealed((v) => !v)}
                className="flex w-full items-center justify-between bg-[#181512] px-5 py-4 text-[#F6F1E9]"
              >
                <div className="flex items-center gap-2.5 text-start">
                  {mapUnsealed ? (
                    <Unlock className="h-4 w-4 text-[#C5A265]" />
                  ) : (
                    <Lock className="h-4 w-4 text-[#C5A265]" />
                  )}
                  <div>
                    <p className="text-xs font-bold">
                      {mapUnsealed
                        ? isAr ? "بطاقة الموقع مفتوحة" : "Location Card Unsealed"
                        : isAr ? "اضغط لكسر الختم وعرض الخريطة" : "Tap to Break Seal & Reveal Map"}
                    </p>
                    <p className="text-[10px] text-[#C5A265]">{effectiveVenue}</p>
                  </div>
                </div>
                <span className="rounded-full border border-[#C5A265]/60 px-2.5 py-0.5 text-[10px] text-[#C5A265]">
                  {mapUnsealed ? (isAr ? "إغلاق" : "Seal") : (isAr ? "فتح" : "Open")}
                </span>
              </button>

              {mapUnsealed && (
                <div className="space-y-4 p-5">
                  <div className="rounded-xl border border-[#DDD0BE] bg-[#F6F1E9] p-3">
                    <svg viewBox="0 0 360 150" className="h-36 w-full" aria-label={isAr ? "مخطط الموقع" : "Venue route card"}>
                      <path d="M 32 120 C 110 110, 150 65, 210 72 S 290 50, 328 38" fill="none" stroke="#C5A265" strokeWidth="2.5" strokeDasharray="6 4" />
                      <circle cx="32" cy="120" r="5" fill="#181512" />
                      <circle cx="210" cy="72" r="6" fill="#C5A265" />
                      <circle cx="328" cy="38" r="6" fill="#181512" />
                      <text x="38" y="140" fontSize="9" fill="#8C7A68">{isAr ? "الوصول" : "Arrival"}</text>
                      <text x="210" y="56" textAnchor="middle" fontSize="9" fill="#181512" fontWeight="bold">{isAr ? "بهو الاستقبال" : "Foyer"}</text>
                      <text x="320" y="24" textAnchor="middle" fontSize="9" fill="#9A7B47" fontWeight="bold">{isAr ? "القاعة" : "Hall"}</text>
                    </svg>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#181512] px-4 py-2.5 text-xs font-bold text-[#F6F1E9]"
                    >
                      <Navigation className="h-3.5 w-3.5 text-[#C5A265]" />
                      <span>{isAr ? "فتح الخرائط" : "Open Directions"}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(`${effectiveVenue}, ${effectiveCity}`, setCopiedAddress)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#181512]/25 px-4 py-2.5 text-xs font-semibold text-[#181512]"
                    >
                      {copiedAddress ? <Check className="h-3.5 w-3.5 text-[#9A7B47]" /> : <Copy className="h-3.5 w-3.5 text-[#9A7B47]" />}
                      <span>{copiedAddress ? (isAr ? "تم" : "Copied") : (isAr ? "نسخ" : "Copy")}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* GALLERY: Flat-Lay & Keepsake Cards */}
          <section className="px-5 py-8">
            <div className="mb-5 text-center">
              <p className="text-[10px] font-bold tracking-[0.28em] text-[#8C7A68] uppercase">
                {isAr ? "تفاصيل الصندوق" : "Flat-Lay Gallery"}
              </p>
              <h3 className="mt-1 text-xl font-bold text-[#181512]">
                {isAr ? "مجموعة البطاقات والرخام" : "Ribbons, Seals & Details"}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { id: "rings", src: UNBOX_ASSETS.flatlayRings, labelAr: "الخواتم والختم", labelEn: "Rings & Seal" },
                { id: "table", src: UNBOX_ASSETS.receptionTable, labelAr: "مائدة العشاء", labelEn: "Reception" },
                { id: "box", src: UNBOX_ASSETS.boxClosed, labelAr: "الصندوق المغلق", labelEn: "Closed Box" },
                { id: "suite", src: UNBOX_ASSETS.suiteFlatlay, labelAr: "المجموعة الكاملة", labelEn: "Full Suite" },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() =>
                    setLightboxItem({
                      id: g.id,
                      src: g.src,
                      labelAr: "تفاصيل",
                      labelEn: "Flat-Lay",
                      titleAr: g.labelAr,
                      titleEn: g.labelEn,
                      subAr: "",
                      subEn: "",
                    })
                  }
                  className="group overflow-hidden rounded-[10px] border border-[#DDD0BE] bg-white p-1.5 shadow-sm"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-[6px]">
                    <img
                      src={g.src}
                      alt={isAr ? g.labelAr : g.labelEn}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="pt-2 pb-1 text-center text-[11px] font-semibold text-[#181512]">
                    {isAr ? g.labelAr : g.labelEn}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* RSVP: Detachable Luxury Reply Card */}
          <section className="px-5 py-8">
            <div className="relative overflow-hidden rounded-[14px] border-2 border-dashed border-[#C5A265] bg-[#FAF7F2] p-6 shadow-[0_14px_35px_rgba(24,21,18,0.1)]">
              <div className="flex items-center justify-between border-b border-[#DDD0BE] pb-3.5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.24em] text-[#9A7B47] uppercase">
                    <Mail className="h-3.5 w-3.5" />
                    <span>{isAr ? "بطاقة الرد القابلة للفصل" : "Detachable Reply Card"}</span>
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-[#181512]">
                    {isAr ? "تأكيد الحضور RSVP" : "Kindly Reply"}
                  </h3>
                </div>
              </div>

              {!rsvpSubmitted ? (
                <form onSubmit={handleRsvpSubmit} className="mt-4 space-y-3.5">
                  <input
                    required
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={isAr ? "الاسم الكريم" : "Guest Full Name"}
                    className="w-full rounded-lg border border-[#DDD0BE] bg-white px-3.5 py-2.5 text-sm text-[#181512] outline-none focus:border-[#181512]"
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAttendance("ATTENDING")}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border py-2.5 text-xs font-bold ${
                        attendance === "ATTENDING"
                          ? "border-[#181512] bg-[#181512] text-[#F6F1E9]"
                          : "border-[#DDD0BE] bg-white text-[#181512]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isAr ? "سأحضر" : "Accepts"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance("DECLINED")}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border py-2.5 text-xs font-bold ${
                        attendance === "DECLINED"
                          ? "border-[#C5A265] bg-[#C5A265] text-[#181512]"
                          : "border-[#DDD0BE] bg-white text-[#8C7A68]"
                      }`}
                    >
                      <Heart className="h-3.5 w-3.5" />
                      <span>{isAr ? "أعتذر" : "Declines"}</span>
                    </button>
                  </div>

                  {attendance === "ATTENDING" && (
                    <div className="flex items-center justify-between rounded-lg border border-[#DDD0BE] bg-white px-3.5 py-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                        <Users className="h-3.5 w-3.5 text-[#9A7B47]" />
                        {isAr ? "عدد الضيوف" : "Guests"}
                      </span>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => setGuestCount((c) => Math.max(1, c - 1))} className="h-7 w-7 rounded-full border border-[#DDD0BE]">-</button>
                        <span className="font-sans text-sm font-bold">{guestCount}</span>
                        <button type="button" onClick={() => setGuestCount((c) => Math.min(8, c + 1))} className="h-7 w-7 rounded-full border border-[#DDD0BE]">+</button>
                      </div>
                    </div>
                  )}

                  <textarea
                    rows={2}
                    value={guestNote}
                    onChange={(e) => setGuestNote(e.target.value)}
                    placeholder={isAr ? "كلمة لطيفة للعروسين (اختياري)" : "Note for the couple (optional)"}
                    className="w-full rounded-lg border border-[#DDD0BE] bg-white px-3.5 py-2 text-xs text-[#181512] outline-none focus:border-[#181512]"
                  />

                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#181512] py-3 text-sm font-bold text-[#F6F1E9] transition hover:bg-[#312B25]"
                  >
                    {isAr ? "إرسال بطاقة الرد" : "Seal & Return Card"}
                  </button>
                </form>
              ) : (
                <div className="mt-4 flex flex-col items-center rounded-xl border border-[#C5A265]/50 bg-white p-5 text-center">
                  <QrCode className="h-12 w-12 text-[#181512]" />
                  <p className="mt-2.5 text-xs font-bold tracking-[0.22em] text-[#9A7B47]">{replyCode}</p>
                  <h4 className="mt-1 text-base font-bold text-[#181512]">
                    {isAr ? `شكراً يا ${guestName}` : `Reply Received, ${guestName}`}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setRsvpSubmitted(false)}
                    className="mt-3 text-xs font-semibold text-[#9A7B47] underline underline-offset-4"
                  >
                    {isAr ? "تعديل الرد" : "Edit Reply"}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* FINAL SECTION: Open Box with Slowly Moving Ribbon */}
          <section className="relative mt-4 flex min-h-[460px] flex-col justify-end overflow-hidden bg-[#181512]">
            <img
              src={UNBOX_ASSETS.suiteFlatlay}
              alt={isAr ? "صندوق الدعوة المفتوح" : "Opened luxury invitation box"}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#181512] via-[#181512]/35 to-transparent" />
            <div className="lu-ribbon pointer-events-none absolute top-14 -inset-x-10 h-6 bg-gradient-to-r from-transparent via-[#E6D6BC]/60 to-transparent blur-[1px]" />

            <div className="relative z-10 px-6 pb-10 text-center text-[#F6F1E9]">
              <button
                type="button"
                onClick={() => handleCopy(shareUrl, setCopiedLink)}
                className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#C5A265]/70 bg-[#181512]/80 px-5 py-2 text-xs font-semibold text-[#F6F1E9] backdrop-blur-md"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-[#C5A265]" /> : <Share2 className="h-3.5 w-3.5 text-[#C5A265]" />}
                <span>{copiedLink ? (isAr ? "تم نسخ الرابط" : "Link Copied") : (isAr ? "مشاركة الدعوة" : "Share Invitation")}</span>
              </button>
              <h3 className="text-2xl font-bold">{effectiveHeadline}</h3>
              <p className="mt-1 text-xs text-[#C5A265]">
                {isAr ? "يشرفنا حضوركم ومشاركتنا فرحتنا" : "We look forward to celebrating with you"}
              </p>
              <p className="mt-3 text-[10px] tracking-[0.26em] text-[#DDD0BE]/80 uppercase">
                INVAILIX · LUXURY UNBOXING WEDDING
              </p>
            </div>
          </section>
        </main>
      )}

      {/* Lightbox Portal */}
      {mounted &&
        lightboxItem &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
            onClick={() => setLightboxItem(null)}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-md overflow-hidden rounded-[18px] border border-[#C5A265]/60 bg-[#FAF7F2] text-[#181512]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#181512]/80 text-[#F6F1E9]"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={lightboxItem.src}
                alt={isAr ? lightboxItem.titleAr : lightboxItem.titleEn}
                className="max-h-[72vh] w-full object-cover"
              />
              <div className="p-4 text-center">
                <h4 className="text-base font-bold">{isAr ? lightboxItem.titleAr : lightboxItem.titleEn}</h4>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
