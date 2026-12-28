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
  Sparkles,
  Moon,
  Film,
  Ticket,
  Gem,
  Star,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface PearlZafafNoirShowcaseProps {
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
  promoReelsVideoUrl?: string | null;
  fontFamilyCss?: string;
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

interface ZafafPhoto {
  id: string;
  src: string;
  chapterAr: string;
  chapterEn: string;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  frameClass: string;
}

const ZAFAF_ASSETS = {
  fireworksFacade: "/images/templates/pearl-zafaf/zafaf-fireworks-facade.webp",
  coupleChandelier: "/images/templates/pearl-zafaf/zafaf-couple-chandelier.webp",
  brideStaircase: "/images/templates/pearl-zafaf/zafaf-bride-staircase.webp",
  groomBalcony: "/images/templates/pearl-zafaf/zafaf-groom-balcony.webp",
  coupleAisle: "/images/templates/pearl-zafaf/zafaf-couple-aisle.webp",
  ringsPearls: "/images/templates/pearl-zafaf/zafaf-rings-pearls.webp",
  galaBallroom: "/images/templates/pearl-zafaf/zafaf-gala-ballroom.webp",
  fireworksFinale: "/images/templates/pearl-zafaf/zafaf-fireworks-finale.webp",
} as const;

const ZAFAF_CHAPTERS: ZafafPhoto[] = [
  {
    id: "bride",
    src: ZAFAF_ASSETS.brideStaircase,
    chapterAr: "الفصل الأول",
    chapterEn: "Chapter I",
    titleAr: "إطلالة على سلم اللؤلؤ",
    titleEn: "Ascending the Pearl Staircase",
    subAr: "فستان مرصع باللؤلؤ وسط إضاءة ليلية دافئة",
    subEn: "Pearl-embroidered silhouette beneath golden staircase lights",
    frameClass: "rounded-t-full rounded-b-[28px]",
  },
  {
    id: "groom",
    src: ZAFAF_ASSETS.groomBalcony,
    chapterAr: "الفصل الثاني",
    chapterEn: "Chapter II",
    titleAr: "شرفة الألعاب النارية",
    titleEn: "The Fireworks Balcony",
    subAr: "أناقة التوكسيدو الليلي وبروش اللؤلؤ تحت سماء مضيئة",
    subEn: "Midnight tuxedo and pearl brooch framed by champagne bursts",
    frameClass: "rounded-[999px] aspect-[3/4]",
  },
  {
    id: "aisle",
    src: ZAFAF_ASSETS.coupleAisle,
    chapterAr: "الفصل الثالث",
    chapterEn: "Chapter III",
    titleAr: "ممر الشموع والكريستال",
    titleEn: "Aisle of Candles & Crystal",
    subAr: "خطوات مشتركة على مرآة الرخام الداكن وسط الثريات",
    subEn: "Walking hand in hand along a mirrored obsidian candlelit aisle",
    frameClass: "rounded-[36px]",
  },
  {
    id: "rings",
    src: ZAFAF_ASSETS.ringsPearls,
    chapterAr: "الفصل الرابع",
    chapterEn: "Chapter IV",
    titleAr: "خواتم العهد وحبات اللؤلؤ",
    titleEn: "Vows, Pearls & Midnight Toast",
    subAr: "علبة مخملية داكنة وإطلالة نافذة على الألعاب النارية",
    subEn: "Velvet ring box adorned with pearls as fireworks bloom outside",
    frameClass: "rounded-tl-[84px] rounded-br-[84px] rounded-tr-[20px] rounded-bl-[20px]",
  },
  {
    id: "ballroom",
    src: ZAFAF_ASSETS.galaBallroom,
    chapterAr: "الفصل الخامس",
    chapterEn: "Chapter V",
    titleAr: "مأدبة القاعة الملكية الليلية",
    titleEn: "The Midnight Gala Banquet",
    subAr: "طاولات سوداء وتنسيقات بيضاء تتلألأ تحت ثريات الكريستال",
    subEn: "Noir banquet tables with white pearl florals beneath chandeliers",
    frameClass: "rounded-b-full rounded-t-[28px]",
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

function FireworkBurstSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {Array.from({ length: 18 }).map((_, idx) => {
        const angle = (idx * 360) / 18;
        const rad = (angle * Math.PI) / 180;
        const r1 = idx % 2 === 0 ? 18 : 26;
        const r2 = idx % 2 === 0 ? 86 : 62;
        const x1 = 100 + Math.cos(rad) * r1;
        const y1 = 100 + Math.sin(rad) * r1;
        const x2 = 100 + Math.cos(rad) * r2;
        const y2 = 100 + Math.sin(rad) * r2;
        return (
          <g key={idx}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={idx % 3 === 0 ? "#F6F3EC" : "#E6C992"}
              strokeWidth={idx % 2 === 0 ? "1.4" : "0.9"}
              strokeLinecap="round"
              opacity={idx % 2 === 0 ? 0.85 : 0.55}
            />
            <circle
              cx={x2}
              cy={y2}
              r={idx % 2 === 0 ? "2.1" : "1.4"}
              fill={idx % 3 === 0 ? "#F6F3EC" : "#E6C992"}
              opacity={0.9}
            />
          </g>
        );
      })}
      <circle cx="100" cy="100" r="3" fill="#FDF4E3" />
    </svg>
  );
}

export function PearlZafafNoirShowcase({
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
  dateStrAr = "الخميس، 4 فبراير 2027 م",
  dateStrEn = "February 4, 2027",
  timeStrAr = "8:00 مساءً",
  timeStrEn = "8:00 PM",
  accentColor = "#E6C992",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_pearl_zafaf_noir.mp4",
  promoReelsVideoUrl = null,
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: PearlZafafNoirShowcaseProps) {
  const isAr = locale === "ar";
  const effectiveHeadline = isAr ? headlineAr : headlineEn;
  const effectiveHosts = isAr ? hostsAr : hostsEn;
  const effectivePoem = isAr ? poemAr : poemEn;
  const effectiveVenue = isAr ? venueAr : venueEn;
  const effectiveCity = isAr ? cityAr : cityEn;
  const effectiveDateStr = isAr ? dateStrAr : dateStrEn;
  const effectiveTimeStr = isAr ? timeStrAr : timeStrEn;
  const heroPrimaryPhoto = customPhotoUrl || ZAFAF_ASSETS.coupleChandelier;

  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<"closed" | "video" | "opened">("closed");
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [videoMuted, setVideoMuted] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<ZafafPhoto | null>(null);
  const [finaleScene, setFinaleScene] = useState<"fireworks" | "ballroom">("fireworks");
  const [showPromoModal, setShowPromoModal] = useState(false);

  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<"ATTENDING" | "DECLINED">("ATTENDING");
  const [guestCount, setGuestCount] = useState(2);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [ticketCode, setTicketCode] = useState("PZL-2027-042");

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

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

  const stopAmbientAudio = useCallback(() => {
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

  const toggleAmbientAudio = useCallback(() => {
    if (audioPlaying) {
      stopAmbientAudio();
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const gain = ctx.createGain();
      gain.gain.value = 0.025;
      gain.connect(ctx.destination);

      const freqs = [220, 277.18, 329.63, 440];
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
  }, [audioPlaying, stopAmbientAudio]);

  useEffect(() => {
    return () => {
      stopAmbientAudio();
    };
  }, [stopAmbientAudio]);

  const handleOpenInvitation = () => {
    if (heroVideoUrl) {
      setStage("video");
      window.setTimeout(() => {
        videoRef.current?.play().catch(() => undefined);
      }, 60);
    } else {
      setStage("opened");
    }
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
    const numeric = ((guestName.trim().length * 37 + guestCount * 19 + 42) % 899) + 100;
    setTicketCode(`PZL-2027-${numeric}`);
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  const handleReplayVideo = () => {
    setStage("video");
    window.setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => undefined);
      }
    }, 60);
  };

  const shareUrl = typeof window !== "undefined" ? window.location.href : "https://invailix.vercel.app/templates/pearl-zafaf";
  const mapsQuery = encodeURIComponent(`${effectiveVenue}, ${effectiveCity}`);
  const promoCaption = isAr
    ? `${effectiveHeadline} — لؤلؤة الزفّة | ${effectiveDateStr} في ${effectiveVenue}. احفظ الدعوة الآن: ${shareUrl}`
    : `${effectiveHeadline} — Pearl Zafaf Noir | ${effectiveDateStr} at ${effectiveVenue}. View invitation: ${shareUrl}`;

  const isTablet = viewportMode === "tablet";
  const shellMaxWidth = isTablet ? "max-w-[740px]" : "max-w-[440px]";

  const paletteStyle = {
    "--pz-gold": accentColor || "#E6C992",
    "--pz-midnight": "#06070B",
    "--pz-navy": "#0B1226",
    "--pz-pearl": "#F6F3EC",
    "--pz-silver": "#B8C1D1",
    fontFamily: fontFamilyCss || "var(--font-amiri), var(--font-cairo), serif",
  } as React.CSSProperties;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={paletteStyle}
      className={`relative mx-auto w-full ${shellMaxWidth} overflow-hidden rounded-[30px] border border-[#E6C992]/30 bg-[#06070B] text-[#F6F3EC] shadow-[0_32px_90px_rgba(0,0,0,0.8)]`}
    >
      <style>{`
        @keyframes pzBurst {
          0%, 100% { transform: scale(0.92) rotate(0deg); opacity: 0.38; }
          50% { transform: scale(1.06) rotate(8deg); opacity: 0.92; }
        }
        @keyframes pzPearlFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .pz-burst, .pz-float { animation: none !important; }
        }
        .pz-burst { animation: pzBurst 5.2s ease-in-out infinite; }
        .pz-float { animation: pzPearlFloat 6s ease-in-out infinite; }
      `}</style>

      {/* Top Floating Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAmbientAudio}
            aria-label={isAr ? "تشغيل أو كتم الموسيقى" : "Toggle ambient audio"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6C992]/40 bg-[#06070B]/70 text-[#E6C992] backdrop-blur-md transition hover:border-[#F6F3EC] hover:text-[#F6F3EC]"
          >
            {audioPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          {stage === "opened" && (
            <button
              type="button"
              onClick={handleReplayVideo}
              aria-label={isAr ? "إعادة عرض الفيديو" : "Replay intro video"}
              className="flex h-9 items-center gap-1.5 rounded-full border border-[#E6C992]/40 bg-[#06070B]/70 px-3 text-[11px] font-medium text-[#F6F3EC] backdrop-blur-md transition hover:border-[#E6C992]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#E6C992]" />
              <span>{isAr ? "إعادة الفيلم" : "Replay"}</span>
            </button>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
            className="h-9 rounded-full border border-[#E6C992]/40 bg-[#06070B]/70 px-3 text-[11px] font-semibold tracking-wider text-[#E6C992] backdrop-blur-md transition hover:border-[#F6F3EC] hover:text-[#F6F3EC]"
          >
            {isAr ? "EN" : "عربي"}
          </button>
        </div>
      </div>

      {/* STAGE 1: Fireworks Burst Opener */}
      {stage === "closed" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-between overflow-hidden px-6 py-16 text-center">
          <img
            src={ZAFAF_ASSETS.fireworksFacade}
            alt={isAr ? "واجهة قاعة لؤلؤة الزفّة تحت الألعاب النارية" : "Pearl Zafaf facade under midnight fireworks"}
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#06070B]/85 via-[#0B1226]/55 to-[#06070B]/95" />

          {/* Ambient Fireworks SVGs */}
          <FireworkBurstSvg className="pz-burst pointer-events-none absolute -top-6 left-4 h-44 w-44 opacity-70" />
          <FireworkBurstSvg className="pz-burst pointer-events-none absolute top-16 -right-8 h-36 w-36 opacity-60 [animation-delay:1.8s]" />

          <div className="relative z-10 mt-6 space-y-2">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#E6C992]/35 bg-[#06070B]/60 px-4 py-1 text-[11px] tracking-[0.22em] text-[#E6C992] uppercase backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isAr ? "ليلة لؤلؤية استثنائية" : "Midnight Fireworks Gala"}</span>
            </p>
            <h1 className="text-3xl font-bold tracking-wide text-[#F6F3EC] drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]">
              {isAr ? "لؤلؤة الزفّة" : "Pearl Zafaf Noir"}
            </h1>
          </div>

          {/* Pearl Circular Trigger */}
          <div className="relative z-10 my-6 flex flex-col items-center gap-5">
            <button
              type="button"
              onClick={handleOpenInvitation}
              className="group relative flex h-44 w-44 items-center justify-center rounded-full border border-[#E6C992]/60 bg-[#0B1226]/70 p-2 shadow-[0_0_55px_rgba(230,201,146,0.3)] backdrop-blur-md transition duration-500 hover:scale-105 hover:border-[#F6F3EC]"
            >
              <span className="absolute inset-2 rounded-full border border-dashed border-[#F6F3EC]/45 transition duration-700 group-hover:rotate-45" />
              <span className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-full bg-[radial-gradient(circle_at_30%_30%,#F6F3EC_0%,#E6C992_35%,#151A2C_88%)] text-[#06070B] shadow-inner">
                <Play className="h-7 w-7 fill-[#06070B]" />
                <span className="text-xs font-bold tracking-wide">
                  {isAr ? "افتح الدعوة" : "Ignite Invite"}
                </span>
              </span>
            </button>
            <p className="max-w-xs text-sm text-[#F6F3EC]/90 drop-shadow">
              {isAr
                ? "اضغط لبدء وميض الألعاب النارية واستكشاف فصول ليلتنا اللؤلؤية"
                : "Tap to unveil the fireworks opening film and nocturnal chapters"}
            </p>
          </div>

          <div className="relative z-10 space-y-1">
            <p className="text-lg font-semibold text-[#E6C992]">{effectiveHeadline}</p>
            <p className="text-xs tracking-wider text-[#B8C1D1]">{effectiveDateStr}</p>
          </div>
        </section>
      )}

      {/* STAGE 2: 10s Cinematic Intro Video */}
      {stage === "video" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-end overflow-hidden bg-[#06070B]">
          {heroVideoUrl && (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={ZAFAF_ASSETS.fireworksFacade}
              playsInline
              autoPlay
              muted={videoMuted}
              onEnded={() => setStage("opened")}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#06070B] via-transparent to-[#06070B]/40" />

          <div className="relative z-20 flex w-full items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => {
                const next = !videoMuted;
                setVideoMuted(next);
                if (videoRef.current) videoRef.current.muted = next;
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C992]/45 bg-[#06070B]/75 px-3.5 py-2 text-xs text-[#F6F3EC] backdrop-blur-md"
            >
              {videoMuted ? <VolumeX className="h-3.5 w-3.5 text-[#E6C992]" /> : <Volume2 className="h-3.5 w-3.5 text-[#E6C992]" />}
              <span>{videoMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                videoRef.current?.pause();
                setStage("opened");
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C992]/60 bg-[#E6C992] px-4 py-2 text-xs font-bold text-[#06070B] transition hover:bg-[#F6F3EC]"
            >
              <Square className="h-3 w-3 fill-[#06070B]" />
              <span>{isAr ? "تجاوز إلى الدعوة" : "Enter Invite"}</span>
            </button>
          </div>
        </section>
      )}

      {/* STAGE 3: Opened Full Experience */}
      {stage === "opened" && (
        <main className="relative bg-[#06070B]">
          {/* HERO: Circular Pearl Frame around Couple & Chandelier */}
          <section className="relative flex flex-col items-center px-6 pt-16 pb-12 text-center">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_top,#182445_0%,transparent_70%)] opacity-80" />
            <FireworkBurstSvg className="pz-burst pointer-events-none absolute top-4 left-2 h-28 w-28 opacity-50" />
            <FireworkBurstSvg className="pz-burst pointer-events-none absolute top-8 right-2 h-24 w-24 opacity-40 [animation-delay:2s]" />

            <p className="relative z-10 text-[11px] font-semibold tracking-[0.25em] text-[#E6C992] uppercase">
              {isAr ? titleAr : titleEn}
            </p>
            <p className="relative z-10 mt-1 text-xs text-[#B8C1D1]">{effectiveHosts}</p>

            {/* Circular Pearl Frame */}
            <div className="relative z-10 mt-7 flex h-72 w-72 items-center justify-center rounded-full border-2 border-[#E6C992]/70 p-2.5 shadow-[0_0_65px_rgba(230,201,146,0.28)]">
              <div className="absolute inset-0 rounded-full border border-[#F6F3EC]/30" />
              {/* Pearl Bead Accents */}
              <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#F6F3EC] shadow-[0_0_12px_#F6F3EC]" />
              <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#F6F3EC] shadow-[0_0_12px_#F6F3EC]" />
              <span className="absolute top-1/2 -left-1.5 h-3 w-3 -translate-y-1/2 rounded-full bg-[#E6C992] shadow-[0_0_12px_#E6C992]" />
              <span className="absolute top-1/2 -right-1.5 h-3 w-3 -translate-y-1/2 rounded-full bg-[#E6C992] shadow-[0_0_12px_#E6C992]" />

              <div className="relative h-full w-full overflow-hidden rounded-full border border-[#E6C992]/50">
                <img
                  src={heroPrimaryPhoto}
                  alt={effectiveHeadline}
                  className="h-full w-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06070B]/85 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-5 px-4">
                  <h2 className="text-2xl font-bold text-[#F6F3EC] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                    {effectiveHeadline}
                  </h2>
                </div>
              </div>
            </div>

            <blockquote className="relative z-10 mt-6 max-w-sm text-sm leading-relaxed text-[#F6F3EC]/90">
              {effectivePoem}
            </blockquote>

            <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-[#E6C992]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C992]/30 bg-[#0B1226]/70 px-3 py-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {effectiveDateStr}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C992]/30 bg-[#0B1226]/70 px-3 py-1.5">
                <Clock className="h-3.5 w-3.5" />
                {effectiveTimeStr}
              </span>
            </div>
          </section>

          {/* INDEPENDENT TIKTOK / REELS PROMO CARD (Separated from main hero intro video) */}
          <section className="px-5 py-6">
            <div className="relative overflow-hidden rounded-[24px] border border-[#E6C992]/30 bg-gradient-to-br from-[#0B1226] via-[#090D1B] to-[#06070B] p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8C1D1]/30 bg-[#141D35] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#B8C1D1] uppercase">
                    <Film className="h-3 w-3 text-[#E6C992]" />
                    <span>{isAr ? "نسخة TikTok & Reels الترويجية" : "TikTok & Reels Promo Kit"}</span>
                  </span>
                  <h3 className="text-base font-bold text-[#F6F3EC]">
                    {isAr ? "مشاركة الفيديو الترويجي العمودي" : "Share the Vertical Social Teaser"}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#B8C1D1]">
                    {promoReelsVideoUrl
                      ? isAr
                        ? "نسخة ترويجية مستقلة تماماً عن فيديو الافتتاح الرئيسي، جاهزة للنشر على TikTok وInstagram Reels."
                        : "Standalone vertical promo reel separate from the main cinematic invitation opener."
                      : isAr
                      ? "تم ربط الفيديو السينمائي الرئيسي بالافتتاحية. عند رفع نسخة TikTok/Reels المنفصلة ستظهر هنا تلقائياً دون التأثير على فيديو الدعوة الأساسي."
                      : "The main cinematic opener is active. Once a separate TikTok/Reels cut is uploaded, it plugs into this dedicated slot without affecting the main video."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPromoModal(true)}
                  className="shrink-0 rounded-full border border-[#E6C992]/50 bg-[#E6C992]/15 px-3 py-1.5 text-[11px] font-semibold text-[#E6C992] transition hover:bg-[#E6C992] hover:text-[#06070B]"
                >
                  {isAr ? "معاينة" : "Preview"}
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(promoCaption, setCopiedCaption)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#B8C1D1]/35 bg-[#06070B]/60 px-3 py-1.5 text-[11px] text-[#F6F3EC] transition hover:border-[#E6C992]"
                >
                  {copiedCaption ? <Check className="h-3.5 w-3.5 text-[#E6C992]" /> : <Copy className="h-3.5 w-3.5 text-[#E6C992]" />}
                  <span>{copiedCaption ? (isAr ? "تم نسخ الوصف" : "Caption Copied") : (isAr ? "نسخ وصف Reels" : "Copy Caption")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(shareUrl, setCopiedLink)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C992]/40 bg-[#06070B]/60 px-3 py-1.5 text-[11px] text-[#E6C992] transition hover:bg-[#E6C992] hover:text-[#06070B]"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                  <span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ رابط المشاركة" : "Copy Share Link")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* COUNTDOWN: Luminous Pearl Chronograph Dial */}
          <section className="px-5 py-8 text-center">
            <div className="mx-auto flex flex-col items-center rounded-[28px] border border-[#E6C992]/25 bg-[radial-gradient(circle_at_center,#101A36_0%,#06070B_75%)] px-4 py-8">
              <div className="mb-5 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#E6C992] uppercase">
                <Moon className="h-3.5 w-3.5" />
                <span>{isAr ? "ساعة اللؤلؤ الليلية" : "Luminous Pearl Dial"}</span>
              </div>

              <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-[#E6C992]/45 bg-[#06070B]/80 shadow-[0_0_50px_rgba(230,201,146,0.18)]">
                <div className="absolute inset-3 rounded-full border border-dashed border-[#B8C1D1]/35" />
                <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                  {[
                    { value: mounted ? timeLeft.days : 0, label: isAr ? "يوم" : "Days" },
                    { value: mounted ? timeLeft.hours : 0, label: isAr ? "ساعة" : "Hours" },
                    { value: mounted ? timeLeft.minutes : 0, label: isAr ? "دقيقة" : "Min" },
                    { value: mounted ? timeLeft.seconds : 0, label: isAr ? "ثانية" : "Sec" },
                  ].map((item) => (
                    <div key={item.label} className="flex flex-col items-center">
                      <span className="font-sans text-3xl font-bold tabular-nums text-[#F6F3EC] drop-shadow-[0_0_14px_rgba(230,201,146,0.5)]">
                        {String(item.value).padStart(2, "0")}
                      </span>
                      <span className="mt-0.5 text-[10px] tracking-widest text-[#E6C992] uppercase">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
                <span className="absolute h-2.5 w-2.5 rounded-full bg-[#F6F3EC] shadow-[0_0_12px_#E6C992]" />
              </div>

              <div className="mt-6">
                <AddToCalendar
                  title={`${effectiveHeadline} — ${isAr ? titleAr : titleEn}`}
                  description={effectivePoem}
                  location={`${effectiveVenue}, ${effectiveCity}`}
                  startDateTime={eventDate}
                  primaryColor="#E6C992"
                />
              </div>
            </div>
          </section>

          {/* STORY CHAPTERS: Floating Animated Pearl Frames (NOT a standard grid) */}
          <section className="px-5 py-8">
            <div className="mb-8 text-center">
              <p className="text-[11px] font-semibold tracking-[0.24em] text-[#E6C992] uppercase">
                {isAr ? "فصول الليلة الملكية" : "Nocturnal Chapters"}
              </p>
              <h3 className="mt-1 text-2xl font-bold text-[#F6F3EC]">
                {isAr ? "رحلة العروسين باللؤلؤ والألعاب النارية" : "A Story in Pearls & Starlight"}
              </h3>
            </div>

            <div className="space-y-8">
              {ZAFAF_CHAPTERS.map((item, idx) => (
                <article
                  key={item.id}
                  className={`pz-float relative flex flex-col ${
                    idx % 2 === 0 ? "items-start text-start" : "items-end text-end"
                  }`}
                  style={{ animationDelay: `${idx * 0.6}s` }}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(item)}
                    className={`group relative w-[86%] overflow-hidden border-2 border-[#E6C992]/45 bg-[#0B1226] p-1.5 shadow-[0_18px_45px_rgba(0,0,0,0.65)] transition duration-500 hover:border-[#F6F3EC] ${item.frameClass}`}
                  >
                    <div className={`relative aspect-[3/4] w-full overflow-hidden ${item.frameClass}`}>
                      <img
                        src={item.src}
                        alt={isAr ? item.titleAr : item.titleEn}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#06070B]/90 via-[#06070B]/15 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-4 text-start">
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#E6C992]/45 bg-[#06070B]/70 px-2.5 py-0.5 text-[10px] font-semibold text-[#E6C992] backdrop-blur-sm">
                          <Gem className="h-2.5 w-2.5" />
                          {isAr ? item.chapterAr : item.chapterEn}
                        </span>
                        <h4 className="mt-2 text-base font-bold text-[#F6F3EC]">
                          {isAr ? item.titleAr : item.titleEn}
                        </h4>
                        <p className="mt-0.5 text-xs text-[#B8C1D1]">
                          {isAr ? item.subAr : item.subEn}
                        </p>
                      </div>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          </section>

          {/* MAP: Gold Lines on Deep Navy Background */}
          <section className="px-5 py-8">
            <div className="overflow-hidden rounded-[26px] border border-[#E6C992]/35 bg-[#0B1226] p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.22em] text-[#E6C992] uppercase">
                    {isAr ? "خريطة الليلة" : "Venue Constellation"}
                  </p>
                  <h3 className="text-lg font-bold text-[#F6F3EC]">{effectiveVenue}</h3>
                  <p className="text-xs text-[#B8C1D1]">{effectiveCity}</p>
                </div>
                <MapPin className="h-6 w-6 text-[#E6C992]" />
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-[#E6C992]/30 bg-[#060A18] p-2">
                <svg viewBox="0 0 360 190" className="h-44 w-full" aria-label={isAr ? "مخطط المسار الذهبي للقاعة" : "Gold route venue map"}>
                  {/* Subtle Navy Grid */}
                  <defs>
                    <pattern id="pzGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E6C992" strokeWidth="0.35" opacity="0.18" />
                    </pattern>
                  </defs>
                  <rect width="360" height="190" fill="url(#pzGrid)" />

                  {/* Glowing Gold Route */}
                  <path
                    d="M 40 155 C 95 145, 110 95, 175 95 S 250 130, 315 55"
                    fill="none"
                    stroke="#E6C992"
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                  />
                  <circle cx="40" cy="155" r="5" fill="#B8C1D1" />
                  <circle cx="175" cy="95" r="7" fill="#E6C992" />
                  <circle cx="175" cy="95" r="13" fill="none" stroke="#F6F3EC" strokeWidth="1" opacity="0.55" />
                  <circle cx="315" cy="55" r="6" fill="#F6F3EC" />

                  <text x="40" y="176" textAnchor="middle" fill="#B8C1D1" fontSize="9">
                    {isAr ? "البوابة" : "Arrival"}
                  </text>
                  <text x="175" y="74" textAnchor="middle" fill="#E6C992" fontSize="10" fontWeight="bold">
                    {isAr ? "قاعة اللؤلؤ" : "Pearl Hall"}
                  </text>
                  <text x="305" y="38" textAnchor="middle" fill="#F6F3EC" fontSize="9">
                    {isAr ? "شرفة الألعاب" : "Fireworks"}
                  </text>
                </svg>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#E6C992] px-4 py-2.5 text-xs font-bold text-[#06070B] transition hover:bg-[#F6F3EC]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>{isAr ? "فتح في خرائط Google" : "Open Directions"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(`${effectiveVenue}, ${effectiveCity}`, setCopiedAddress)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E6C992]/45 px-4 py-2.5 text-xs text-[#F6F3EC] transition hover:border-[#F6F3EC]"
                >
                  {copiedAddress ? <Check className="h-3.5 w-3.5 text-[#E6C992]" /> : <Copy className="h-3.5 w-3.5 text-[#E6C992]" />}
                  <span>{copiedAddress ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ العنوان" : "Copy")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* RSVP: Midnight Gala Ticket with Pearl Wax Seal */}
          <section className="px-5 py-8">
            <div className="relative overflow-hidden rounded-[26px] border border-[#E6C992]/45 bg-gradient-to-b from-[#0E152B] to-[#06070B] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.7)]">
              {/* Ticket Perforation Notches */}
              <span className="pointer-events-none absolute top-28 -left-3 h-6 w-6 rounded-full bg-[#06070B] border border-[#E6C992]/45" />
              <span className="pointer-events-none absolute top-28 -right-3 h-6 w-6 rounded-full bg-[#06070B] border border-[#E6C992]/45" />

              <div className="flex items-center justify-between border-b border-dashed border-[#E6C992]/35 pb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-[#E6C992] uppercase">
                    <Ticket className="h-3.5 w-3.5" />
                    <span>{isAr ? "تذكرة الحضور الليلية" : "Midnight Admission Pass"}</span>
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-[#F6F3EC]">
                    {isAr ? "تأكيد الحضور RSVP" : "Confirm Attendance"}
                  </h3>
                </div>
                {/* Pearl Wax Seal */}
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#E6C992] bg-[radial-gradient(circle_at_30%_30%,#FFFFFF_0%,#E6C992_60%,#8D7448_100%)] text-[#06070B] shadow-[0_0_25px_rgba(230,201,146,0.4)]">
                  <Star className="h-5 w-5 fill-[#06070B]" />
                </div>
              </div>

              {!rsvpSubmitted ? (
                <form onSubmit={handleRsvpSubmit} className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#E6C992]">
                      {isAr ? "الاسم الكريم" : "Full Name"}
                    </label>
                    <input
                      required
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder={isAr ? "اكتب اسمك الكامل" : "Enter your name"}
                      className="w-full rounded-xl border border-[#E6C992]/35 bg-[#06070B]/80 px-3.5 py-2.5 text-sm text-[#F6F3EC] placeholder-[#B8C1D1]/50 outline-none focus:border-[#E6C992]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAttendance("ATTENDING")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                        attendance === "ATTENDING"
                          ? "border-[#E6C992] bg-[#E6C992] text-[#06070B]"
                          : "border-[#E6C992]/30 bg-[#06070B]/60 text-[#F6F3EC]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isAr ? "يشرفني الحضور" : "Attending"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance("DECLINED")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                        attendance === "DECLINED"
                          ? "border-[#B8C1D1] bg-[#B8C1D1] text-[#06070B]"
                          : "border-[#E6C992]/30 bg-[#06070B]/60 text-[#B8C1D1]"
                      }`}
                    >
                      <Heart className="h-3.5 w-3.5" />
                      <span>{isAr ? "أعتذر بكل ود" : "Regrets"}</span>
                    </button>
                  </div>

                  {attendance === "ATTENDING" && (
                    <div className="flex items-center justify-between rounded-xl border border-[#E6C992]/25 bg-[#06070B]/60 px-3.5 py-2.5">
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#F6F3EC]">
                        <Users className="h-3.5 w-3.5 text-[#E6C992]" />
                        {isAr ? "عدد المرافقين" : "Party Size"}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                          className="h-7 w-7 rounded-full border border-[#E6C992]/40 text-sm text-[#E6C992]"
                        >
                          -
                        </button>
                        <span className="w-5 text-center font-sans text-sm font-bold text-[#F6F3EC]">
                          {guestCount}
                        </span>
                        <button
                          type="button"
                          onClick={() => setGuestCount((c) => Math.min(8, c + 1))}
                          className="h-7 w-7 rounded-full border border-[#E6C992]/40 text-sm text-[#E6C992]"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}

                  <textarea
                    rows={2}
                    value={guestNote}
                    onChange={(e) => setGuestNote(e.target.value)}
                    placeholder={isAr ? "كلمة تهنئة أو ملاحظة (اختياري)" : "Warm wishes or note (optional)"}
                    className="w-full rounded-xl border border-[#E6C992]/30 bg-[#06070B]/80 px-3.5 py-2.5 text-xs text-[#F6F3EC] placeholder-[#B8C1D1]/50 outline-none focus:border-[#E6C992]"
                  />

                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#E6C992] py-3 text-sm font-bold text-[#06070B] shadow-[0_10px_30px_rgba(230,201,146,0.3)] transition hover:bg-[#F6F3EC]"
                  >
                    {isAr ? "ختم وإصدار تذكرة الحضور" : "Seal & Issue Gala Pass"}
                  </button>
                </form>
              ) : (
                <div className="mt-5 flex flex-col items-center rounded-2xl border border-[#E6C992]/40 bg-[#06070B]/80 p-5 text-center">
                  <QrCode className="h-12 w-12 text-[#E6C992]" />
                  <p className="mt-3 text-xs tracking-[0.25em] text-[#E6C992]">{ticketCode}</p>
                  <h4 className="mt-1 text-base font-bold text-[#F6F3EC]">
                    {isAr ? `تم تسجيل ردك يا ${guestName}` : `Pass Sealed for ${guestName}`}
                  </h4>
                  <p className="mt-1 text-xs text-[#B8C1D1]">
                    {attendance === "ATTENDING"
                      ? isAr
                        ? `بانتظار تشريفك (${guestCount} ضيوف)`
                        : `We look forward to hosting you (${guestCount} guests)`
                      : isAr
                      ? "شكراً لمشاركتنا مشاعرك الطيبة"
                      : "Thank you for your warm wishes"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRsvpSubmitted(false)}
                    className="mt-4 text-xs font-semibold text-[#E6C992] underline underline-offset-4"
                  >
                    {isAr ? "تعديل التذكرة" : "Edit Pass"}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* FINALE: Couple Under Fireworks & Full Moon */}
          <section className="relative mt-4 flex min-h-[540px] flex-col justify-end overflow-hidden">
            <img
              src={finaleScene === "fireworks" ? ZAFAF_ASSETS.fireworksFinale : ZAFAF_ASSETS.galaBallroom}
              alt={isAr ? "ختام لؤلؤة الزفّة تحت الألعاب النارية" : "Pearl Zafaf finale under fireworks"}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06070B] via-[#06070B]/35 to-transparent" />

            <div className="relative z-10 px-6 pb-10 text-center">
              <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#E6C992]/40 bg-[#06070B]/70 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setFinaleScene("fireworks")}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    finaleScene === "fireworks" ? "bg-[#E6C992] text-[#06070B]" : "text-[#F6F3EC]"
                  }`}
                >
                  {isAr ? "الألعاب النارية" : "Fireworks"}
                </button>
                <button
                  type="button"
                  onClick={() => setFinaleScene("ballroom")}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    finaleScene === "ballroom" ? "bg-[#E6C992] text-[#06070B]" : "text-[#F6F3EC]"
                  }`}
                >
                  {isAr ? "قاعة العشاء" : "Gala Hall"}
                </button>
              </div>

              <h3 className="text-2xl font-bold text-[#F6F3EC] drop-shadow">
                {effectiveHeadline}
              </h3>
              <p className="mt-1.5 text-xs text-[#E6C992]">
                {isAr ? "تحت سماء الليل وبريق اللؤلؤ ننتظركم" : "Beneath the fireworks and pearl light, we await you"}
              </p>
              <p className="mt-4 text-[10px] tracking-[0.22em] text-[#B8C1D1]/80 uppercase">
                INVAILIX · PEARL ZAFAF NOIR
              </p>
            </div>
          </section>
        </main>
      )}

      {/* Lightbox Portal */}
      {mounted &&
        lightboxPhoto &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
            onClick={() => setLightboxPhoto(null)}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-md overflow-hidden rounded-[26px] border border-[#E6C992]/50 bg-[#06070B]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-[#F6F3EC]"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={lightboxPhoto.src}
                alt={isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                className="max-h-[72vh] w-full object-cover"
              />
              <div className="p-4 text-center">
                <p className="text-[11px] font-semibold text-[#E6C992]">
                  {isAr ? lightboxPhoto.chapterAr : lightboxPhoto.chapterEn}
                </p>
                <h4 className="mt-0.5 text-base font-bold text-[#F6F3EC]">
                  {isAr ? lightboxPhoto.titleAr : lightboxPhoto.titleEn}
                </h4>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Promo TikTok / Reels Modal Portal */}
      {mounted &&
        showPromoModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
            onClick={() => setShowPromoModal(false)}
          >
            <div
              className="relative w-full max-w-sm overflow-hidden rounded-[26px] border border-[#E6C992]/50 bg-[#0B1226] p-5 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowPromoModal(false)}
                aria-label="Close"
                className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-[#F6F3EC]"
              >
                <X className="h-4 w-4" />
              </button>
              <Film className="mx-auto h-7 w-7 text-[#E6C992]" />
              <h4 className="mt-2 text-base font-bold text-[#F6F3EC]">
                {isAr ? "منصة مشاركة Reels & TikTok" : "Reels & TikTok Promo Slot"}
              </h4>
              {promoReelsVideoUrl ? (
                <video
                  src={promoReelsVideoUrl}
                  controls
                  playsInline
                  className="mt-4 aspect-[9/16] max-h-[55vh] w-full rounded-2xl object-cover"
                />
              ) : (
                <div className="mt-4 flex aspect-[9/16] max-h-[45vh] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#E6C992]/40 bg-[#06070B] p-4">
                  <Sparkles className="h-8 w-8 text-[#E6C992]" />
                  <p className="mt-3 text-xs leading-relaxed text-[#B8C1D1]">
                    {isAr
                      ? "تم حجز هذا الإطار العمودي المستقل (9:16) لنسخة TikTok/Reels. حالياً تم إرفاق فيديو الافتتاح الرئيسي فقط؛ أرسل ملف النسخة القصيرة متى شئت لربطه هنا فوراً."
                      : "Reserved 9:16 vertical slot for the standalone TikTok/Reels cut. Only the main intro film was attached; upload the short reel whenever ready."}
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={() => handleCopy(promoCaption, setCopiedCaption)}
                className="mt-4 w-full rounded-full bg-[#E6C992] py-2.5 text-xs font-bold text-[#06070B]"
              >
                {copiedCaption ? (isAr ? "تم نسخ الوصف!" : "Caption Copied!") : (isAr ? "نسخ وصف النشر" : "Copy Post Caption")}
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
