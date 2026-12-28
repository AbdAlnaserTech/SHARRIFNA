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
  Star,
  Ticket,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";

export interface StarlitFashionBirthdayShowcaseProps {
  titleAr: string;
  titleEn: string;
  headlineAr: string;
  headlineEn: string;
  ageLabelAr?: string;
  ageLabelEn?: string;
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

interface StarlitPhoto {
  id: string;
  src: string;
  tagAr: string;
  tagEn: string;
  titleAr: string;
  titleEn: string;
}

const STARLIT_ASSETS = {
  rooftopHero: "/images/templates/starlit-fashion-birthday/starlit-rooftop-hero.webp",
  portraitBalcony: "/images/templates/starlit-fashion-birthday/starlit-portrait-balcony.webp",
  marqueeAge: "/images/templates/starlit-fashion-birthday/starlit-marquee-age.webp",
  atriumWalk: "/images/templates/starlit-fashion-birthday/starlit-atrium-walk.webp",
  cakeSilver: "/images/templates/starlit-fashion-birthday/starlit-cake-silver.webp",
  flatlayClutch: "/images/templates/starlit-fashion-birthday/starlit-flatlay-clutch.webp",
  loungeInterior: "/images/templates/starlit-fashion-birthday/starlit-lounge-interior.webp",
  rooftopFinale: "/images/templates/starlit-fashion-birthday/starlit-rooftop-finale.webp",
} as const;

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

export function StarlitFashionBirthdayShowcase({
  titleAr,
  titleEn,
  headlineAr,
  headlineEn,
  ageLabelAr,
  ageLabelEn,
  hostsAr,
  hostsEn,
  poemAr,
  poemEn,
  venueAr,
  venueEn,
  cityAr = "",
  cityEn = "",
  eventDate,
  dateStrAr = "",
  dateStrEn = "",
  timeStrAr = "",
  timeStrEn = "",
  accentColor = "#C5B3DF",
  customPhotoUrl = null,
  heroVideoUrl = "/videos/themes/reel_starlit_fashion_birthday.mp4",
  fontFamilyCss,
  locale = "ar",
  viewportMode = "mobile",
  onToggleLocale,
  onRsvpConfirm,
}: StarlitFashionBirthdayShowcaseProps) {
  const isAr = locale === "ar";
  const effectiveName = (isAr ? headlineAr : headlineEn) || (isAr ? "[اسم صاحبة الميلاد]" : "[Birthday Name]");
  const effectiveAge = (isAr ? ageLabelAr : ageLabelEn) || "";
  const effectiveHosts = isAr ? hostsAr : hostsEn;
  const effectiveMessage = (isAr ? poemAr : poemEn) || (isAr ? "[الرسالة]" : "[Message]");
  const effectiveVenue = (isAr ? venueAr : venueEn) || (isAr ? "[المكان]" : "[Venue]");
  const effectiveCity = isAr ? cityAr : cityEn;
  const effectiveDateStr = (isAr ? dateStrAr : dateStrEn) || (isAr ? "[التاريخ]" : "[Date]");
  const effectiveTimeStr = (isAr ? timeStrAr : timeStrEn) || (isAr ? "[الوقت]" : "[Time]");
  const heroPrimaryPhoto = customPhotoUrl || STARLIT_ASSETS.portraitBalcony;

  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<"closed" | "video" | "opened">("closed");
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [videoMuted, setVideoMuted] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<StarlitPhoto | null>(null);

  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<"ATTENDING" | "DECLINED">("ATTENDING");
  const [guestCount, setGuestCount] = useState(2);
  const [guestNote, setGuestNote] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [passCode, setPassCode] = useState("SFB-2027-001");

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
      gain.gain.value = 0.018;
      gain.connect(ctx.destination);
      const freqs = [220, 277.18, 329.63, 415.3];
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

  const handleEnter = () => {
    if (heroVideoUrl) {
      setStage("video");
      window.setTimeout(() => {
        videoRef.current?.play().catch(() => undefined);
      }, 60);
    } else {
      setStage("opened");
    }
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
    const num = ((guestName.trim().length * 31 + guestCount * 17 + 25) % 899) + 100;
    setPassCode(`SFB-2027-${num}`);
    setRsvpSubmitted(true);
    onRsvpConfirm?.();
  };

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : "https://invailix.vercel.app/templates/starlit-fashion-birthday";
  const mapsQuery = encodeURIComponent([effectiveVenue, effectiveCity].filter(Boolean).join(", "));
  const isTablet = viewportMode === "tablet";
  const shellMaxWidth = isTablet ? "max-w-[740px]" : "max-w-[440px]";

  const themeVars = {
    "--sf-lilac": accentColor || "#C5B3DF",
    "--sf-navy": "#080D1B",
    "--sf-chrome": "#CBD5E1",
    "--sf-ice": "#A8D5F0",
    "--sf-pearl": "#F8FAFC",
    fontFamily: fontFamilyCss || "var(--font-cairo), sans-serif",
  } as React.CSSProperties;

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={themeVars}
      className={`relative mx-auto w-full ${shellMaxWidth} overflow-hidden rounded-[24px] border border-[#CBD5E1]/35 bg-[#080D1B] text-[#F8FAFC] shadow-[0_30px_90px_rgba(8,13,27,0.75)]`}
    >
      {/* Top Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            aria-label={isAr ? "تشغيل أو كتم الصوت" : "Toggle ambient audio"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#CBD5E1]/40 bg-[#080D1B]/70 text-[#CBD5E1] backdrop-blur-md"
          >
            {audioPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          {stage === "opened" && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#CBD5E1]/40 bg-[#080D1B]/70 px-3 text-[11px] font-semibold text-[#F8FAFC] backdrop-blur-md"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#A8D5F0]" />
              <span>{isAr ? "إعادة" : "Replay"}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleLocale?.(isAr ? "en" : "ar")}
          className="pointer-events-auto h-9 rounded-full border border-[#C5B3DF]/50 bg-[#080D1B]/70 px-3 text-[11px] font-bold tracking-wider text-[#F8FAFC] backdrop-blur-md"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {/* 1. OPENING HERO WITH VIDEO */}
      {stage === "closed" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-between overflow-hidden bg-[#080D1B] px-6 py-16 text-center">
          {heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={STARLIT_ASSETS.rooftopHero}
              playsInline
              autoPlay
              loop
              muted
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
          ) : (
            <img
              src={STARLIT_ASSETS.rooftopHero}
              alt={isAr ? "سطح الحفل الليلي" : "Starlit rooftop terrace"}
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#080D1B]/75 via-[#080D1B]/30 to-[#080D1B]/92" />

          <div className="relative z-10 mt-6 space-y-2">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#CBD5E1]/40 bg-[#080D1B]/65 px-4 py-1 text-[10px] font-semibold tracking-[0.26em] text-[#A8D5F0] uppercase backdrop-blur-sm">
              <Star className="h-3.5 w-3.5 text-[#C5B3DF]" />
              <span>{isAr ? "سهرة أزياء تحت النجوم" : "STARLIT ROOFTOP SOIRÉE"}</span>
            </p>
            <h1 className="text-3xl font-bold tracking-wide text-[#F8FAFC] drop-shadow">
              {isAr ? titleAr : titleEn}
            </h1>
          </div>

          {/* 2. "Enter the Celebration" Button with Silver Glow */}
          <div className="relative z-10 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={handleEnter}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#F8FAFC]/80 bg-[#F8FAFC]/12 px-8 py-4 text-sm font-bold tracking-wide text-[#F8FAFC] shadow-[0_0_38px_rgba(203,213,225,0.45),inset_0_0_18px_rgba(197,179,223,0.28)] backdrop-blur-md transition hover:scale-105 hover:bg-[#F8FAFC] hover:text-[#080D1B]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{isAr ? "ادخل إلى الاحتفال" : "Enter the Celebration"}</span>
            </button>
            <p className="text-xs text-[#CBD5E1]">
              {isAr ? "ليلة فاخرة من الأناقة فوق أضواء المدينة" : "An evening of chrome light & rooftop elegance"}
            </p>
          </div>

          <div className="relative z-10 space-y-1">
            <p className="text-xl font-bold text-[#F8FAFC]">{effectiveName}</p>
            {effectiveAge && <p className="text-xs font-semibold text-[#C5B3DF]">{effectiveAge}</p>}
            <p className="text-xs tracking-widest text-[#A8D5F0]">{effectiveDateStr}</p>
          </div>
        </section>
      )}

      {/* VIDEO STAGE */}
      {stage === "video" && (
        <section className="relative flex min-h-[760px] flex-col items-center justify-end overflow-hidden bg-[#080D1B]">
          {heroVideoUrl && (
            <video
              ref={videoRef}
              src={heroVideoUrl}
              poster={STARLIT_ASSETS.rooftopHero}
              playsInline
              autoPlay
              muted={videoMuted}
              onEnded={() => setStage("opened")}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080D1B] via-transparent to-[#080D1B]/30" />

          <div className="relative z-20 flex w-full items-center justify-between px-5 pb-6">
            <button
              type="button"
              onClick={() => {
                const next = !videoMuted;
                setVideoMuted(next);
                if (videoRef.current) videoRef.current.muted = next;
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1]/45 bg-[#080D1B]/80 px-3.5 py-2 text-xs text-[#F8FAFC]"
            >
              {videoMuted ? <VolumeX className="h-3.5 w-3.5 text-[#A8D5F0]" /> : <Volume2 className="h-3.5 w-3.5 text-[#A8D5F0]" />}
              <span>{videoMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم" : "Mute")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                videoRef.current?.pause();
                setStage("opened");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#080D1B]"
            >
              <Square className="h-3 w-3 fill-[#080D1B]" />
              <span>{isAr ? "تجاوز" : "Skip Intro"}</span>
            </button>
          </div>
        </section>
      )}

      {/* OPENED MAGAZINE-EDITORIAL EXPERIENCE */}
      {stage === "opened" && (
        <main className="bg-[#080D1B]">
          {/* 4. HERO: Magazine-Style Typography */}
          <section className="px-5 pt-16 pb-10">
            <div className="flex items-center justify-between border-b border-[#CBD5E1]/25 pb-2 text-[10px] font-semibold tracking-[0.26em] text-[#CBD5E1] uppercase">
              <span>{isAr ? titleAr : titleEn}</span>
              <span className="text-[#C5B3DF]">{effectiveAge || "EDITION"}</span>
            </div>

            <h2 className="mt-4 text-4xl font-bold tracking-tight text-[#F8FAFC]">
              {effectiveName}
            </h2>
            {effectiveHosts && <p className="mt-1 text-xs text-[#A8D5F0]">{effectiveHosts}</p>}

            <div className="relative mt-5 overflow-hidden rounded-[14px] border border-[#CBD5E1]/40 bg-[#10182F] p-1.5 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
              <div className="relative aspect-[3/4] overflow-hidden rounded-[10px]">
                <img src={heroPrimaryPhoto} alt={effectiveName} className="h-full w-full object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080D1B]/85 via-transparent to-transparent" />
                <div className="absolute inset-x-4 bottom-3 flex items-center justify-between text-xs text-[#F8FAFC]">
                  <span>{effectiveDateStr}</span>
                  <span className="text-[#C5B3DF]">{effectiveTimeStr}</span>
                </div>
              </div>
            </div>

            <blockquote className="mt-5 border-s-2 border-[#C5B3DF] ps-3.5 text-sm leading-relaxed text-[#CBD5E1]">
              {effectiveMessage}
            </blockquote>
          </section>

          {/* 5. STORY SECTIONS: Birthday Journey */}
          <section className="space-y-6 px-5 py-8">
            <div className="text-center">
              <p className="text-[10px] font-bold tracking-[0.28em] text-[#A8D5F0] uppercase">
                {isAr ? "رحلة الاحتفال" : "The Birthday Edit"}
              </p>
              <h3 className="mt-1 text-2xl font-bold text-[#F8FAFC]">
                {isAr ? "لحظات تحت سماء المدينة" : "Moments Above the Skyline"}
              </h3>
            </div>

            {[
              {
                id: "roof",
                src: STARLIT_ASSETS.rooftopHero,
                tagAr: "الوصول",
                tagEn: "Arrival",
                titleAr: "تراس الأضواء والورود البنفسجية",
                titleEn: "The Starlit Glass Terrace",
              },
              {
                id: "age",
                src: STARLIT_ASSETS.marqueeAge,
                tagAr: "محطة مميزة",
                tagEn: "Milestone",
                titleAr: effectiveAge || (isAr ? "بداية فصل جديد متألق" : "A Luminous New Chapter"),
                titleEn: effectiveAge || "A Luminous New Chapter",
              },
              {
                id: "atrium",
                src: STARLIT_ASSETS.atriumWalk,
                tagAr: "الأناقة",
                tagEn: "Editorial",
                titleAr: "إطلالة البهو الزجاجي",
                titleEn: "Glass Atrium Reflections",
              },
            ].map((item, idx) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-[16px] border border-[#CBD5E1]/25 bg-[#0F172D] p-2"
              >
                <button
                  type="button"
                  onClick={() =>
                    setLightboxItem({
                      id: item.id,
                      src: item.src,
                      tagAr: item.tagAr,
                      tagEn: item.tagEn,
                      titleAr: item.titleAr,
                      titleEn: item.titleEn,
                    })
                  }
                  className="grid w-full grid-cols-5 items-center gap-3 text-start"
                >
                  {idx % 2 === 0 ? (
                    <>
                      <div className="col-span-3 aspect-[4/5] overflow-hidden rounded-[10px]">
                        <img src={item.src} alt={isAr ? item.titleAr : item.titleEn} loading="lazy" className="h-full w-full object-cover object-top" />
                      </div>
                      <div className="col-span-2 space-y-1 pe-1">
                        <span className="text-[10px] font-bold tracking-widest text-[#C5B3DF] uppercase">
                          {isAr ? item.tagAr : item.tagEn}
                        </span>
                        <h4 className="text-sm font-bold leading-snug text-[#F8FAFC]">
                          {isAr ? item.titleAr : item.titleEn}
                        </h4>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="col-span-2 space-y-1 ps-1">
                        <span className="text-[10px] font-bold tracking-widest text-[#A8D5F0] uppercase">
                          {isAr ? item.tagAr : item.tagEn}
                        </span>
                        <h4 className="text-sm font-bold leading-snug text-[#F8FAFC]">
                          {isAr ? item.titleAr : item.titleEn}
                        </h4>
                      </div>
                      <div className="col-span-3 aspect-[4/5] overflow-hidden rounded-[10px]">
                        <img src={item.src} alt={isAr ? item.titleAr : item.titleEn} loading="lazy" className="h-full w-full object-cover object-top" />
                      </div>
                    </>
                  )}
                </button>
              </article>
            ))}
          </section>

          {/* 6. COUNTDOWN: Luxury Digital Fashion Clock */}
          <section className="px-5 py-8">
            <div className="rounded-[20px] border border-[#CBD5E1]/35 bg-[linear-gradient(135deg,#0D1529_0%,#151A36_100%)] p-6 text-center shadow-[0_0_40px_rgba(168,213,240,0.12)]">
              <div className="mb-4 inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.28em] text-[#A8D5F0] uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#C5B3DF]" />
                <span>{isAr ? "الساعة الرقمية للأمسية" : "DIGITAL FASHION CLOCK"}</span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[
                  { v: mounted ? timeLeft.days : 0, l: isAr ? "يوم" : "DAYS" },
                  { v: mounted ? timeLeft.hours : 0, l: isAr ? "ساعة" : "HRS" },
                  { v: mounted ? timeLeft.minutes : 0, l: isAr ? "دقيقة" : "MIN" },
                  { v: mounted ? timeLeft.seconds : 0, l: isAr ? "ثانية" : "SEC" },
                ].map((unit) => (
                  <div key={unit.l} className="rounded-xl border border-[#CBD5E1]/25 bg-[#080D1B]/80 py-3">
                    <span className="block font-mono text-2xl font-bold tabular-nums text-[#F8FAFC]">
                      {String(unit.v).padStart(2, "0")}
                    </span>
                    <span className="mt-1 block text-[9px] font-semibold tracking-widest text-[#C5B3DF]">
                      {unit.l}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <AddToCalendar
                  title={`${effectiveName} — ${isAr ? titleAr : titleEn}`}
                  description={effectiveMessage}
                  location={[effectiveVenue, effectiveCity].filter(Boolean).join(", ")}
                  startDateTime={eventDate}
                  primaryColor="#CBD5E1"
                />
              </div>
            </div>
          </section>

          {/* 8. EVENT DETAILS: Premium Event Card */}
          <section className="px-5 py-6">
            <div className="rounded-[20px] border border-[#C5B3DF]/40 bg-[#0F172D] p-6">
              <div className="border-b border-[#CBD5E1]/20 pb-3 text-center">
                <p className="text-[10px] font-bold tracking-[0.26em] text-[#C5B3DF] uppercase">
                  {isAr ? "تفاصيل السهرة" : "Event Details"}
                </p>
                <h3 className="mt-1 text-xl font-bold text-[#F8FAFC]">{effectiveVenue}</h3>
              </div>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between border-b border-dashed border-[#CBD5E1]/20 pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#A8D5F0]"><Calendar className="h-4 w-4" /><span>{isAr ? "التاريخ" : "Date"}</span></dt>
                  <dd className="font-bold">{effectiveDateStr}</dd>
                </div>
                <div className="flex items-center justify-between border-b border-dashed border-[#CBD5E1]/20 pb-2">
                  <dt className="inline-flex items-center gap-1.5 text-[#A8D5F0]"><Clock className="h-4 w-4" /><span>{isAr ? "الوقت" : "Time"}</span></dt>
                  <dd className="font-bold">{effectiveTimeStr}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="inline-flex items-center gap-1.5 text-[#A8D5F0]"><MapPin className="h-4 w-4" /><span>{isAr ? "المكان" : "Venue"}</span></dt>
                  <dd className="text-end font-bold">{effectiveVenue}</dd>
                </div>
              </dl>
            </div>
          </section>

          {/* 10. GALLERY */}
          <section className="px-5 py-8">
            <h3 className="mb-4 text-center text-xl font-bold text-[#F8FAFC]">
              {isAr ? "تفاصيل الأناقة والحفل" : "Soirée Gallery"}
            </h3>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() =>
                  setLightboxItem({
                    id: "lounge",
                    src: STARLIT_ASSETS.loungeInterior,
                    tagAr: "الصالة",
                    tagEn: "Penthouse Lounge",
                    titleAr: "إطلالة البنتهاوس الفضي",
                    titleEn: "Silver Chrome Lounge",
                  })
                }
                className="group relative block aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-[#CBD5E1]/30"
              >
                <img src={STARLIT_ASSETS.loungeInterior} alt="Penthouse Lounge" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute bottom-2.5 start-3 rounded-full bg-[#080D1B]/75 px-3 py-0.5 text-[10px] font-semibold text-[#A8D5F0] backdrop-blur-sm">
                  {isAr ? "صالة البنتهاوس" : "Penthouse Lounge"}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: "cake", src: STARLIT_ASSETS.cakeSilver, labelAr: "كعكة الليلك والفضة", labelEn: "Silver Star Cake" },
                  { id: "flatlay", src: STARLIT_ASSETS.flatlayClutch, labelAr: "تفاصيل الأناقة", labelEn: "Editorial Details" },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() =>
                      setLightboxItem({
                        id: g.id,
                        src: g.src,
                        tagAr: "تفاصيل",
                        tagEn: "Details",
                        titleAr: g.labelAr,
                        titleEn: g.labelEn,
                      })
                    }
                    className="group overflow-hidden rounded-[14px] border border-[#CBD5E1]/30 bg-[#0F172D] p-1"
                  >
                    <div className="aspect-[3/4] overflow-hidden rounded-[10px]">
                      <img src={g.src} alt={isAr ? g.labelAr : g.labelEn} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    </div>
                    <p className="pt-2 pb-1 text-center text-[11px] font-semibold text-[#CBD5E1]">
                      {isAr ? g.labelAr : g.labelEn}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 9. MAP */}
          <section className="px-5 py-6">
            <div className="rounded-[20px] border border-[#CBD5E1]/30 bg-[#0F172D] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.24em] text-[#A8D5F0] uppercase">
                    {isAr ? "موقع الحفل" : "Rooftop Location"}
                  </p>
                  <h3 className="mt-0.5 text-lg font-bold text-[#F8FAFC]">{effectiveVenue}</h3>
                  {effectiveCity && <p className="text-xs text-[#CBD5E1]">{effectiveCity}</p>}
                </div>
                <MapPin className="h-5 w-5 shrink-0 text-[#C5B3DF]" />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#F8FAFC] px-4 py-3 text-xs font-bold text-[#080D1B]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>{isAr ? "فتح الخرائط" : "Open Directions"}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy([effectiveVenue, effectiveCity].filter(Boolean).join(", "), setCopiedAddress)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1]/40 px-4 py-3 text-xs font-semibold text-[#F8FAFC]"
                >
                  {copiedAddress ? <Check className="h-3.5 w-3.5 text-[#A8D5F0]" /> : <Copy className="h-3.5 w-3.5 text-[#A8D5F0]" />}
                  <span>{copiedAddress ? (isAr ? "تم" : "Copied") : (isAr ? "نسخ" : "Copy")}</span>
                </button>
              </div>
            </div>
          </section>

          {/* 7. RSVP: VIP Guest Pass */}
          <section className="px-5 py-8">
            <div className="rounded-[22px] border border-[#C5B3DF]/55 bg-[linear-gradient(135deg,#0F172D_0%,#181E3B_100%)] p-6 shadow-[0_0_40px_rgba(197,179,223,0.16)]">
              <div className="flex items-center justify-between border-b border-dashed border-[#CBD5E1]/30 pb-3.5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.24em] text-[#C5B3DF] uppercase">
                    <Ticket className="h-3.5 w-3.5" />
                    <span>{isAr ? "بطاقة ضيف VIP" : "VIP Guest Pass"}</span>
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                    {isAr ? "تأكيد الحضور RSVP" : "Confirm Attendance"}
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
                    placeholder={isAr ? "الاسم الكامل" : "Full Name"}
                    className="w-full rounded-xl border border-[#CBD5E1]/30 bg-[#080D1B]/80 px-3.5 py-2.5 text-sm text-[#F8FAFC] outline-none focus:border-[#C5B3DF]"
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAttendance("ATTENDING")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${
                        attendance === "ATTENDING"
                          ? "border-[#F8FAFC] bg-[#F8FAFC] text-[#080D1B]"
                          : "border-[#CBD5E1]/25 text-[#F8FAFC]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isAr ? "حاضر" : "Attending"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance("DECLINED")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${
                        attendance === "DECLINED"
                          ? "border-[#C5B3DF] bg-[#C5B3DF] text-[#080D1B]"
                          : "border-[#CBD5E1]/25 text-[#CBD5E1]"
                      }`}
                    >
                      <Heart className="h-3.5 w-3.5" />
                      <span>{isAr ? "أعتذر" : "Regrets"}</span>
                    </button>
                  </div>

                  {attendance === "ATTENDING" && (
                    <div className="flex items-center justify-between rounded-xl border border-[#CBD5E1]/25 bg-[#080D1B]/80 px-3.5 py-2">
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#CBD5E1]">
                        <Users className="h-3.5 w-3.5 text-[#A8D5F0]" />
                        {isAr ? "عدد الضيوف" : "Guests"}
                      </span>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => setGuestCount((c) => Math.max(1, c - 1))} className="h-7 w-7 rounded-full border border-[#CBD5E1]/35">-</button>
                        <span className="font-mono text-sm font-bold">{guestCount}</span>
                        <button type="button" onClick={() => setGuestCount((c) => Math.min(8, c + 1))} className="h-7 w-7 rounded-full border border-[#CBD5E1]/35">+</button>
                      </div>
                    </div>
                  )}

                  <textarea
                    rows={2}
                    value={guestNote}
                    onChange={(e) => setGuestNote(e.target.value)}
                    placeholder={isAr ? "تهنئة أو ملاحظة (اختياري)" : "Birthday wish (optional)"}
                    className="w-full rounded-xl border border-[#CBD5E1]/30 bg-[#080D1B]/80 px-3.5 py-2 text-xs text-[#F8FAFC] outline-none focus:border-[#C5B3DF]"
                  />

                  <button
                    type="submit"
                    className="w-full rounded-full bg-gradient-to-r from-[#CBD5E1] via-[#F8FAFC] to-[#C5B3DF] py-3 text-sm font-bold text-[#080D1B]"
                  >
                    {isAr ? "إصدار بطاقة VIP" : "Activate VIP Pass"}
                  </button>
                </form>
              ) : (
                <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#A8D5F0]/45 bg-[#080D1B]/90 p-5 text-center">
                  <QrCode className="h-12 w-12 text-[#F8FAFC]" />
                  <p className="mt-2.5 font-mono text-xs font-bold tracking-[0.22em] text-[#C5B3DF]">{passCode}</p>
                  <h4 className="mt-1 text-base font-bold text-[#F8FAFC]">
                    {isAr ? `تم تفعيل بطاقتك يا ${guestName}` : `VIP Pass Active, ${guestName}`}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setRsvpSubmitted(false)}
                    className="mt-3 text-xs font-semibold text-[#A8D5F0] underline underline-offset-4"
                  >
                    {isAr ? "تعديل الرد" : "Edit Pass"}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* 11. FINAL ROOFTOP CELEBRATION WITH SOFT SILVER-LILAC FADE */}
          <section className="relative mt-4 flex min-h-[520px] flex-col justify-end overflow-hidden bg-[#080D1B]">
            <img
              src={STARLIT_ASSETS.rooftopFinale}
              alt={isAr ? "الاحتفال على السطح تحت النجوم" : "Rooftop birthday celebration under stars"}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080D1B] via-[#C5B3DF]/18 to-transparent" />

            <div className="relative z-10 px-6 pb-10 text-center text-[#F8FAFC]">
              <button
                type="button"
                onClick={() => handleCopy(shareUrl, setCopiedLink)}
                className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1]/60 bg-[#080D1B]/75 px-5 py-2 text-xs font-semibold text-[#F8FAFC] backdrop-blur-md"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-[#A8D5F0]" /> : <Share2 className="h-3.5 w-3.5 text-[#A8D5F0]" />}
                <span>{copiedLink ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "مشاركة الدعوة" : "Share Invite")}</span>
              </button>
              <h3 className="text-2xl font-bold drop-shadow">{effectiveName}</h3>
              {effectiveAge && <p className="mt-1 text-xs text-[#C5B3DF]">{effectiveAge}</p>}
              <p className="mt-3 text-[10px] tracking-[0.26em] text-[#CBD5E1]/75 uppercase">
                INVAILIX · STARLIT FASHION BIRTHDAY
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
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
            onClick={() => setLightboxItem(null)}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-md overflow-hidden rounded-[20px] border border-[#CBD5E1]/45 bg-[#080D1B]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/80 text-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={lightboxItem.src}
                alt={isAr ? lightboxItem.titleAr : lightboxItem.titleEn}
                className="max-h-[72vh] w-full object-cover"
              />
              <div className="p-4 text-center">
                <p className="text-[10px] font-semibold text-[#C5B3DF]">
                  {isAr ? lightboxItem.tagAr : lightboxItem.tagEn}
                </p>
                <h4 className="mt-0.5 text-base font-bold text-[#F8FAFC]">
                  {isAr ? lightboxItem.titleAr : lightboxItem.titleEn}
                </h4>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
