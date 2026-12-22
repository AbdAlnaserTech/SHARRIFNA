"use client";

import React, { useState, useEffect, useRef } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { Sparkles, ArrowRight, ArrowLeft, RotateCcw, Heart, Eye, Volume2, VolumeX, Wand2, Flower2, Sun, Moon, X } from "lucide-react";
import { BrandLogo } from "../brand/BrandLogo";
import { ScratchDateReveal } from "./ScratchDateReveal";
import { resolveOpenerVariantMedia, type ParticleMood } from "@sharrifna/shared";

export type OpenerVariant =
  | "SILK_RIBBON"
  | "FLORAL_ENVELOPE"
  | "PALACE_DOORS"
  | "ROYAL_ENVELOPE"
  | "VELVET_POCKET"
  | "SILK_CURTAINS"
  | "GOLD_SCRATCH"
  | "ROYAL_SCROLL";

export interface InvitationOpeningExperienceProps {
  variant?: OpenerVariant;
  particleMood?: ParticleMood;
  recipientName?: string;
  hostsText?: string;
  coupleNames?: string;
  couplePhotoUrl?: string | null;
  coverImageUrl?: string | null;
  openerVideoUrl?: string | null;
  headline?: string;
  eventDate?: string;
  children: React.ReactNode;
  allowVariantSwitch?: boolean;
  defaultOpened?: boolean;
  showScratchDateReveal?: boolean;
  showFloatingDock?: boolean;
  paperMode?: "ivory" | "dark";
  onPaperModeChange?: (mode: "ivory" | "dark") => void;
  onTriggerBloom?: () => void;
  onVariantChange?: (variant: OpenerVariant) => void;
  onOpen?: () => void;
  onSkip?: () => void;
}

const OPENER_SHIMMER_NODES = [
  { id: 1, topPct: 16, leftPct: 12, sizePx: 4, delayS: 0.1 },
  { id: 2, topPct: 24, leftPct: 86, sizePx: 5, delayS: 0.9 },
  { id: 3, topPct: 68, leftPct: 14, sizePx: 3, delayS: 1.5 },
  { id: 4, topPct: 74, leftPct: 84, sizePx: 4, delayS: 0.5 },
  { id: 5, topPct: 44, leftPct: 8, sizePx: 3, delayS: 1.9 },
  { id: 6, topPct: 48, leftPct: 91, sizePx: 4, delayS: 1.2 },
] as const;

const CURTAIN_FLORAL_FLECKS = [
  { id: 1, side: "left", topPct: 18, offsetPct: 28, sizePx: 11, rotateDeg: -22, color: "#FDA4AF" },
  { id: 2, side: "left", topPct: 38, offsetPct: 58, sizePx: 9, rotateDeg: 35, color: "#FDE68A" },
  { id: 3, side: "left", topPct: 62, offsetPct: 34, sizePx: 12, rotateDeg: -40, color: "#FB7185" },
  { id: 4, side: "left", topPct: 81, offsetPct: 64, sizePx: 10, rotateDeg: 18, color: "#E7D3BC" },
  { id: 5, side: "right", topPct: 22, offsetPct: 32, sizePx: 11, rotateDeg: 28, color: "#FDA4AF" },
  { id: 6, side: "right", topPct: 45, offsetPct: 62, sizePx: 9, rotateDeg: -30, color: "#FDE68A" },
  { id: 7, side: "right", topPct: 67, offsetPct: 36, sizePx: 12, rotateDeg: 42, color: "#FB7185" },
  { id: 8, side: "right", topPct: 84, offsetPct: 58, sizePx: 10, rotateDeg: -16, color: "#E7D3BC" },
] as const;

function formatStageEventDate(eventDate?: string, locale?: string): string {
  if (!eventDate) return "May 18, 2027";
  const parsed = new Date(eventDate);
  if (Number.isNaN(parsed.getTime())) return "May 18, 2027";
  try {
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA" : "en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(parsed);
  } catch {
    return "May 18, 2027";
  }
}

function CalligraphicEntranceMotif({
  expanded = false,
  tone = "gold",
}: {
  expanded?: boolean;
  tone?: "gold" | "dark";
}) {
  const lineColor = tone === "dark" ? "bg-[#92400E]/45" : "bg-[#D5B490]/65";
  const diamondColor = tone === "dark" ? "border-[#92400E]/70 bg-[#BC9368]/30" : "border-[#FDE68A]/80 bg-[#BC9368]/40";
  const wingWidth = expanded ? "w-14 sm:w-16" : "w-7 sm:w-9";
  return (
    <div className="flex items-center justify-center gap-2 my-1 pointer-events-none" aria-hidden="true">
      <span className={`h-px ${wingWidth} ${lineColor} transition-all duration-700`} />
      <span className={`w-2 h-2 rotate-45 border ${diamondColor} transition-transform duration-700 ${expanded ? "scale-125" : "scale-100"}`} />
      <span className={`h-px ${wingWidth} ${lineColor} transition-all duration-700`} />
    </div>
  );
}

function WaxSealSpecSweep() {
  return (
    <span
      className="invailix-foil-sweep pointer-events-none absolute inset-0 rounded-full"
      aria-hidden="true"
    />
  );
}

export function InvitationOpeningExperience({
  variant: initialVariant = "SILK_RIBBON",
  particleMood = "GOLD_DUST",
  recipientName,
  hostsText,
  coupleNames,
  couplePhotoUrl,
  coverImageUrl,
  openerVideoUrl,
  headline,
  eventDate,
  children,
  allowVariantSwitch = true,
  defaultOpened = false,
  showScratchDateReveal = false,
  showFloatingDock = false,
  paperMode,
  onPaperModeChange,
  onTriggerBloom,
  onVariantChange,
  onOpen,
  onSkip,
}: InvitationOpeningExperienceProps) {
  const { locale, direction } = useDirection();
  const [variant, setVariant] = useState<OpenerVariant>(initialVariant);
  const selectVariant = (next: OpenerVariant) => {
    setVariant(next);
    onVariantChange?.(next);
  };
  useEffect(() => {
    onVariantChange?.(variant);
  }, [variant, onVariantChange]);
  const [isOpening, setIsOpening] = useState(false);
  const [isOpened, setIsOpened] = useState(defaultOpened);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicLoopActive, setMusicLoopActive] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [nearBottom, setNearBottom] = useState(false);
  const goldScratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const goldScratchDraggingRef = useRef(false);
  const goldScratchHitsRef = useRef(0);
  const musicCtxRef = useRef<AudioContext | null>(null);
  const musicIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [sparkles, setSparkles] = useState<
    Array<{ id: number; destX: number; destY: number; size: number; color: string; duration: number }>
  >([]);

  // Gentle synthesized ambient wedding harp progression toggle
  useEffect(() => {
    if (!musicLoopActive || typeof window === "undefined") {
      if (musicIntervalRef.current) {
        clearInterval(musicIntervalRef.current);
        musicIntervalRef.current = null;
      }
      if (musicCtxRef.current && musicCtxRef.current.state !== "closed") {
        void musicCtxRef.current.close().catch(() => {});
        musicCtxRef.current = null;
      }
      return;
    }

    const playArpeggio = () => {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioCtx) return;
        if (!musicCtxRef.current || musicCtxRef.current.state === "closed") {
          musicCtxRef.current = new AudioCtx();
        }
        const ctx = musicCtxRef.current;
        if (ctx.state === "suspended") void ctx.resume();
        const chords = [
          [261.63, 329.63, 392.0, 493.88, 523.25],
          [220.0, 261.63, 329.63, 392.0, 440.0],
          [174.61, 220.0, 261.63, 329.63, 440.0],
          [196.0, 246.94, 293.66, 392.0, 440.0],
        ];
        const bar = Math.floor(Date.now() / 2200) % chords.length;
        const notes = chords[bar] || chords[0]!;
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i % 2 === 0 ? "triangle" : "sine";
          const start = ctx.currentTime + i * 0.24;
          osc.frequency.setValueAtTime(freq, start);
          g.gain.setValueAtTime(0.0001, start);
          g.gain.exponentialRampToValueAtTime(0.045, start + 0.05);
          g.gain.exponentialRampToValueAtTime(0.0001, start + 1.8);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 1.9);
        });
      } catch {}
    };

    playArpeggio();
    musicIntervalRef.current = setInterval(playArpeggio, 2200);
    return () => {
      if (musicIntervalRef.current) clearInterval(musicIntervalRef.current);
      if (musicCtxRef.current && musicCtxRef.current.state !== "closed") {
        void musicCtxRef.current.close().catch(() => {});
      }
    };
  }, [musicLoopActive]);

  // Synthesized Luxury Celestial Chime (Web Audio API)
  const playLuxuryChime = () => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume();

      const freqs = [523.25, 659.25, 783.99, 987.77, 1046.50, 1318.51];
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.06);

        gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.06);
        gain.gain.linearRampToValueAtTime(0.08 / (i + 1), ctx.currentTime + i * 0.06 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.06 + 0.7);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + i * 0.06);
        osc.stop(ctx.currentTime + i * 0.06 + 0.75);
      });
    } catch (e) {
      // Safe ignore
    }
  };

  const burstSparkles = () => {
    const paletteMap: Record<ParticleMood, string[]> = {
      GOLD_DUST: ["#D8AE7F", "#FDE68A", "#FFFFFF", "#F59E0B", "#F4E8DB"],
      ROSE_PETALS: ["#FB7185", "#FDA4AF", "#FDE68A", "#FECDD3", "#FFFFFF"],
      GOLD_CONFETTI: ["#FBBF24", "#34D399", "#FDE68A", "#FFFFFF", "#D8AE7F"],
      FIREWORKS_SPARKS: ["#C084FC", "#F472B6", "#FBBF24", "#38BDF8", "#FFFFFF"],
      FLOATING_BALLOONS: ["#38BDF8", "#F472B6", "#FBBF24", "#A78BFA", "#34D399"],
    };
    const colors = paletteMap[particleMood] || paletteMap.GOLD_DUST;
    const count = particleMood === "FIREWORKS_SPARKS" || particleMood === "GOLD_CONFETTI" ? 44 : 32;
    const newSparkles = Array.from({ length: count }, (_, i) => {
      const angle = ((i * 137.5) % 360) * (Math.PI / 180);
      const distance = 38 + ((i * 31) % 120);
      return {
        id: 1000 + i,
        destX: Math.cos(angle) * distance,
        destY:
          particleMood === "FLOATING_BALLOONS"
            ? -(45 + ((i * 23) % 125))
            : Math.sin(angle) * distance - (15 + ((i * 11) % 35)),
        size: particleMood === "FLOATING_BALLOONS" ? 10 + (i % 6) * 2 : 4 + (i % 5) * 1.4,
        color: colors[i % colors.length] || "#D8AE7F",
        duration: particleMood === "FLOATING_BALLOONS" ? 0.9 + (i % 5) * 0.12 : 0.55 + (i % 5) * 0.1,
      };
    });
    setSparkles(newSparkles);
    setTimeout(() => setSparkles([]), 1200);
  };

  // Sync with prop change if initialVariant changes
  useEffect(() => {
    setVariant(initialVariant);
  }, [initialVariant]);

  // Preload curtain/palace cinema backdrops immediately while envelope sits sealed
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sources = [
      coverImageUrl,
  openerVideoUrl,
      "/images/cinema/hand_in_hand_silk.webp",
      "/images/cinema/princess_palace_arch.webp",
    ].filter(Boolean) as string[];
    sources.forEach((src) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
    });
  }, [coverImageUrl]);

  // Ease dock subtlety near bottom footer so scroll content stays completely clear
  useEffect(() => {
    if (!showFloatingDock || !isOpened || typeof window === "undefined") return;
    const onScroll = () => {
      const remaining = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      setNearBottom(remaining < 160);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [showFloatingDock, isOpened]);

  // Paint shimmering gold scratch-to-open canvas whenever GOLD_SCRATCH stage resets
  useEffect(() => {
    if (variant !== "GOLD_SCRATCH" || isOpened) return;
    goldScratchHitsRef.current = 0;
    const canvas = goldScratchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#E7D3BC");
    g.addColorStop(0.4, "#BC9368");
    g.addColorStop(0.7, "#F5E6D3");
    g.addColorStop(1, "#8F6B48");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 1.5;
    for (let x = -h; x < w + h; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(18, 14, 11, 0.8)";
    ctx.font = "700 18px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(locale === "ar" ? "✦ امسح أو اكشط الغطاء الذهبي ✦" : "✦ Scratch gold foil to unlock ✦", w / 2, h / 2);
  }, [variant, isOpened, locale]);

  // Check for prefers-reduced-motion: honor reduced transitions on click without bypassing cover stage
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setReducedMotion(true);
    }

    const handleChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };

    mediaQuery.addEventListener?.("change", handleChange);
    return () => mediaQuery.removeEventListener?.("change", handleChange);
  }, []);

  const handleOpen = () => {
    if (isOpened || isOpening) return;

    // Trigger luxury audio chime, gold particles & optional bloom shower
    playLuxuryChime();
    burstSparkles();
    onTriggerBloom?.();

    // Trigger subtle haptic feedback on mobile if supported
    if (typeof window !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate?.([30, 50, 30]);
      } catch (e) {
        // Safe ignore
      }
    }

    if (reducedMotion) {
      setIsOpened(true);
      onOpen?.();
      return;
    }

    setIsOpening(true);
    // Smooth transition matching choreographic animation timing (1050ms)
    setTimeout(() => {
      setIsOpened(true);
      setIsOpening(false);
      onOpen?.();
    }, 1050);
  };

  const handleSkip = () => {
    setIsOpening(false);
    setIsOpened(true);
    onSkip?.();
  };

  const handleReplay = () => {
    setIsOpened(false);
    setIsOpening(false);
  };

  // If already opened, render the invitation with replay badge & optional Koroty-style floating cinematic control dock
  if (isOpened) {
    const openerChoices: Array<{ id: OpenerVariant; labelAr: string; labelEn: string }> = [
      { id: "SILK_CURTAINS", labelAr: "ستائر الحرير والورود", labelEn: "Silk Curtains" },
      { id: "PALACE_DOORS", labelAr: "بوابة القصر الملكي", labelEn: "Palace Doors" },
      { id: "SILK_RIBBON", labelAr: "شريط الحرير اللؤلؤي", labelEn: "Silk Ribbon" },
      { id: "FLORAL_ENVELOPE", labelAr: "بستان الورد القرمزي", labelEn: "Floral Wax Seal" },
      { id: "VELVET_POCKET", labelAr: "مخمل أتيلييه", labelEn: "Velvet Pocket" },
      { id: "ROYAL_ENVELOPE", labelAr: "الظرف المذهب", labelEn: "Gold Envelope" },
      { id: "GOLD_SCRATCH", labelAr: "اكشط الغلاف الذهبي", labelEn: "Scratch Gold" },
      { id: "ROYAL_SCROLL", labelAr: "اللفافة الملكية", labelEn: "Royal Scroll" },
    ];

    return (
      <div className="relative w-full transition-opacity duration-700 animate-fadeIn">
        {/* Replay Opener Bar */}
        <div className="w-full flex items-center justify-between px-4 py-2.5 bg-[#1B1B1B]/90 border-b border-[#BC9368]/25 backdrop-blur-md text-xs select-none">
          <div className="flex items-center gap-2 text-[#D5B490]">
            <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="text-[11px] font-semibold">
              {locale === "ar" ? "دعوة إنفايليكس التفاعلية المعتمدة" : "INVAILIX Interactive Invitation"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
            {onPaperModeChange && paperMode && (
              <button
                type="button"
                onClick={() => onPaperModeChange(paperMode === "ivory" ? "dark" : "ivory")}
                data-testid="opener-paper-mode-toggle"
                className="flex items-center gap-1 text-[11px] font-bold transition-colors px-2.5 py-1 rounded-lg border border-[#BC9368]/45 hover:border-[#BC9368] bg-[#161310] text-[#EAD8BE] cursor-pointer"
                title={locale === "ar" ? "تبديل مظهر الورق العاجي والليلي" : "Switch Ivory / Night Paper"}
              >
                {paperMode === "ivory" ? (
                  <>
                    <Moon className="w-3 h-3 text-[#BC9368]" />
                    <span className="hidden sm:inline">{locale === "ar" ? "الليلي الملكي" : "Dark"}</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3 h-3 text-[#FDE68A]" />
                    <span className="hidden sm:inline">{locale === "ar" ? "العاجي الورقي" : "Ivory"}</span>
                  </>
                )}
              </button>
            )}
            {onTriggerBloom && (
              <button
                type="button"
                onClick={onTriggerBloom}
                className="flex items-center gap-1 text-[11px] text-[#FDA4AF] hover:text-white transition-colors px-2.5 py-1 rounded-lg border border-rose-400/35 hover:border-rose-400/70 bg-[#1B1215] cursor-pointer"
                title={locale === "ar" ? "نثر الورود والبركات" : "Scatter Roses"}
              >
                <Flower2 className="w-3 h-3" />
                <span className="hidden sm:inline">{locale === "ar" ? "ورود وبركات" : "Rose Shower"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="flex items-center gap-1 text-[11px] text-[#D4D0CD] hover:text-[#BC9368] transition-colors px-2.5 py-1 rounded-lg border border-[#5A5759]/40 hover:border-[#BC9368]/60 bg-[#121110] cursor-pointer"
              title={locale === "ar" ? "تبديل الصوت" : "Toggle audio chime"}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#BC9368]" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={handleReplay}
              data-testid="replay-opener-btn"
              className="flex items-center gap-1.5 text-[11px] text-[#D4D0CD] hover:text-[#BC9368] transition-colors px-2.5 py-1 rounded-lg border border-[#5A5759]/40 hover:border-[#BC9368]/60 bg-[#121110] cursor-pointer"
              title={locale === "ar" ? "إعادة مشاهدة حركة فتح الدعوة" : "Replay opening animation"}
            >
              <RotateCcw className="w-3 h-3" />
              <span>{locale === "ar" ? "إعادة فتح الدعوة" : "Replay Opener"}</span>
            </button>
          </div>
        </div>

        {children}

        {showScratchDateReveal && (
          <div
            className={`p-4 sm:p-5 border-t transition-colors ${
              paperMode === "ivory"
                ? "bg-[#FAF6EE] border-[#D8C7AE]"
                : "bg-[#0E0D0C] border-[#BC9368]/25"
            }`}
          >
            <ScratchDateReveal
              eventDate={eventDate}
              locale={locale === "en" ? "en" : "ar"}
              variant={paperMode === "ivory" ? "ivory" : "dark"}
            />
          </div>
        )}

        {/* Koroty-Inspired Floating Cinematic Control Dock (Smart Collapsible & Non-Obstructive) */}
        {showFloatingDock && (
          <div
            className={`fixed z-40 transition-all duration-300 ${
              dockCollapsed
                ? "bottom-4 end-4"
                : `bottom-3.5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 max-w-[94vw] ${
                    nearBottom ? "opacity-75 hover:opacity-100 scale-95" : "opacity-100"
                  }`
            }`}
            data-testid="floating-cinematic-dock"
          >
            {dockCollapsed ? (
              <button
                type="button"
                onClick={() => setDockCollapsed(false)}
                data-testid="dock-expand-btn"
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#12100E]/95 border border-[#BC9368]/65 text-[#EAD8BE] hover:text-white shadow-[0_8px_25px_rgba(0,0,0,0.85)] backdrop-blur-xl inline-flex items-center gap-2 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <Wand2 className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{locale === "ar" ? "أدوات الدعوة" : "Controls"}</span>
              </button>
            ) : (
              <>
                {drawerOpen && allowVariantSwitch && (
                  <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#110F0E]/95 border border-[#BC9368]/55 shadow-[0_18px_50px_rgba(0,0,0,0.85)] backdrop-blur-xl overflow-x-auto max-w-[92vw]">
                    {openerChoices.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          selectVariant(opt.id);
                          setDrawerOpen(false);
                          setIsOpened(false);
                          setIsOpening(false);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${
                          variant === opt.id
                            ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                            : "bg-[#221E1B] text-[#F4E8DB] hover:bg-[#322B26]"
                        }`}
                      >
                        {locale === "ar" ? opt.labelAr : opt.labelEn}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full bg-[#12100E]/95 border border-[#BC9368]/60 shadow-[0_12px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl text-xs whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setMusicLoopActive((m) => !m)}
                    data-testid="dock-music-toggle"
                    className={`min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-full font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                      musicLoopActive
                        ? "bg-[#BC9368] text-[#0C0A0A]"
                        : "bg-[#1F1C19] text-[#F4E8DB] hover:bg-[#2C2722]"
                    }`}
                  >
                    {musicLoopActive ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">
                      {musicLoopActive
                        ? locale === "ar"
                          ? "إيقاف الموسيقى"
                          : "Pause Music"
                        : locale === "ar"
                        ? "موسيقى الزفاف"
                        : "Play Music"}
                    </span>
                  </button>

                  {allowVariantSwitch && (
                    <button
                      type="button"
                      onClick={() => setDrawerOpen((d) => !d)}
                      data-testid="dock-cinematic-switcher"
                      className="min-h-[36px] px-3 sm:px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#BC9368] to-[#D5B490] text-[#0C0A0A] font-extrabold inline-flex items-center gap-1.5 shadow cursor-pointer hover:opacity-95 transition whitespace-nowrap"
                    >
                      <Wand2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="sm:hidden">{locale === "ar" ? "الافتتاحيات" : "Openers"}</span>
                      <span className="hidden sm:inline">{locale === "ar" ? "افتتاحية سينمائية" : "Try Opening"}</span>
                      <span className="px-1.5 py-0.2 rounded-full bg-[#0C0A0A]/15 text-[9px] font-black">8</span>
                    </button>
                  )}

                  {onTriggerBloom && (
                    <button
                      type="button"
                      onClick={onTriggerBloom}
                      data-testid="dock-rose-bloom-btn"
                      className="min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-full bg-[#2B151B] border border-rose-400/45 text-[#FDA4AF] hover:text-white font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Flower2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{locale === "ar" ? "نثر الورود" : "Bloom"}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      setDockCollapsed(true);
                    }}
                    data-testid="dock-minimize-btn"
                    aria-label={locale === "ar" ? "تصغير الشريط" : "Minimize dock"}
                    className="min-w-[36px] min-h-[36px] rounded-full bg-white/5 hover:bg-white/15 text-[#D4D0CD] hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="relative min-h-[580px] w-full max-w-xl mx-auto rounded-3xl overflow-hidden bg-[#0C0A0A] border border-[#BC9368]/40 shadow-[0_20px_60px_rgba(0,0,0,0.85)] flex flex-col items-center justify-between p-4 sm:p-6 select-none"
      style={{ perspective: "1200px" }}
      dir={direction}
    >
      {/* Subtle Bespoke Opener Stage Atmosphere Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={resolveOpenerVariantMedia(variant).posterUrl}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-20 blur-[2px] scale-105 pointer-events-none transition-all duration-700"
      />
      {/* Background Ambient Glow */}
      <div
        className={`absolute inset-0 pointer-events-none ${
          particleMood === "FIREWORKS_SPARKS"
            ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#C084FC]/25 via-[#0C0A0A]/85 to-black"
            : particleMood === "ROSE_PETALS"
            ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#FB7185]/20 via-[#0C0A0A]/85 to-black"
            : particleMood === "GOLD_CONFETTI"
            ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#FBBF24]/25 via-[#0C0A0A]/85 to-black"
            : particleMood === "FLOATING_BALLOONS"
            ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#38BDF8]/25 via-[#0C0A0A]/85 to-black"
            : "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#BC9368]/20 via-[#0C0A0A]/80 to-black"
        }`}
      />

      {/* Top Floating Controls Bar */}
      <div className="w-full z-20 flex flex-wrap items-center justify-between gap-2 pb-2">
        {allowVariantSwitch ? (
          <div className="flex items-center flex-wrap bg-[#1B1B1B]/95 border border-[#5A5759]/50 rounded-full p-1 text-[10px] gap-1 shadow-md">
            <button
              onClick={() => selectVariant("SILK_RIBBON")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "SILK_RIBBON"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "شريط الحرير" : "Silk Ribbon"}
            </button>
            <button
              onClick={() => selectVariant("FLORAL_ENVELOPE")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "FLORAL_ENVELOPE"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "بستان الورد" : "Botanical"}
            </button>
            <button
              onClick={() => selectVariant("PALACE_DOORS")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "PALACE_DOORS"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "بوابة محراب" : "Palace Doors"}
            </button>
            <button
              onClick={() => selectVariant("VELVET_POCKET")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "VELVET_POCKET"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "مخمل أتيلييه" : "Velvet Pocket"}
            </button>
            <button
              onClick={() => selectVariant("ROYAL_ENVELOPE")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "ROYAL_ENVELOPE"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "الظرف المذهب" : "Gold Envelope"}
            </button>
            <button
              onClick={() => selectVariant("SILK_CURTAINS")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "SILK_CURTAINS"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "ستائر الحرير" : "Silk Curtains"}
            </button>
            <button
              onClick={() => selectVariant("GOLD_SCRATCH")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "GOLD_SCRATCH"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "اكشط واكشف" : "Gold Scratch"}
            </button>
            <button
              onClick={() => selectVariant("ROYAL_SCROLL")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "ROYAL_SCROLL"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "اللفافة الملكية" : "Royal Scroll"}
            </button>
          </div>
        ) : (
          <div className="text-[10px] text-[#BC9368] tracking-widest uppercase font-mono">
            INVAILIX BESPOKE EXPERIENCE
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="p-1.5 rounded-full bg-[#1B1B1B]/90 border border-[#BC9368]/40 text-[#D5B490] hover:text-white hover:border-[#BC9368] transition cursor-pointer"
            title={locale === "ar" ? "الصوت التفاعلي" : "Toggle chime"}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleSkip}
            className="text-[11px] px-3 py-1.5 rounded-full bg-[#1B1B1B]/90 border border-[#BC9368]/40 text-[#D5B490] hover:text-white hover:border-[#BC9368] transition-all cursor-pointer font-medium shadow-sm"
          >
            {locale === "ar" ? "تخطي الافتتاحية" : "Skip Opener"}
          </button>
        </div>
      </div>

      {/* Central Visual Stage */}
      <div className="w-full flex-1 flex flex-col items-center justify-center my-4 z-10 relative">
        {/* Deterministic Ambient Stardust Nodes framing the stage */}
        {OPENER_SHIMMER_NODES.map((node) => (
          <span
            key={node.id}
            aria-hidden="true"
            className="invailix-stage-spark pointer-events-none absolute rounded-full bg-[#FDE68A]/75"
            style={{
              top: `${node.topPct}%`,
              left: `${node.leftPct}%`,
              width: `${node.sizePx}px`,
              height: `${node.sizePx}px`,
              boxShadow: "0 0 8px rgba(213,180,144,0.8)",
              animationDelay: `${node.delayS}s`,
            }}
          />
        ))}

        {/* Render Golden Sparkles Burst */}
        {sparkles.map((p) => (
          <div
            key={p.id}
            className="absolute rounded-full pointer-events-none z-50 animate-ping"
            style={{
              left: "50%",
              top: "45%",
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              boxShadow: `0 0 10px ${p.color}`,
              transform: `translate(calc(-50% + ${p.destX}px), calc(-50% + ${p.destY}px))`,
              transition: `all ${p.duration}s cubic-bezier(0.1, 0.8, 0.3, 1)`,
              opacity: isOpening ? 1 : 0,
            }}
          />
        ))}
        
        {/* ========================================================
           VARIANT 1: SILK RIBBON & BOW WITH WAX SEAL (شريط الحرير)
           ======================================================== */}
        {variant === "SILK_RIBBON" && (
          <div
            onClick={handleOpen}
            className={`relative w-full max-w-[340px] aspect-[4/3] rounded-2xl bg-[#FDFBF7] border-2 border-[#E5DEC9] shadow-[0_20px_50px_rgba(0,0,0,0.7)] cursor-pointer group transition-all duration-500 hover:scale-[1.02] overflow-hidden ${
              isOpening ? "scale-[0.98]" : ""
            }`}
          >
            {/* Fine Linen Texture / Subtle Embossed Border */}
            <div className="absolute inset-2 rounded-xl border border-[#D5CBB5]/60 pointer-events-none" />

            {/* Inner Card Preview (peeking under the flap) */}
            <div
              className={`absolute inset-x-4 top-4 bottom-4 rounded-xl bg-white border border-[#E5DEC9] p-4 flex flex-col items-center justify-center text-center transition-all duration-700 ${
                isOpening ? "-translate-y-8 shadow-xl" : "translate-y-0"
              }`}
            >
              <span className="text-[10px] tracking-widest text-[#92400E] uppercase font-bold font-arabic">
                {locale === "ar" ? "دعوة زفاف مبارك" : "Royal Wedding Invitation"}
              </span>
              <CalligraphicEntranceMotif expanded={isOpening} tone="dark" />
              <div className="text-sm sm:text-base font-bold text-[#1F2937] font-amiri font-arabic line-clamp-1">
                {coupleNames || headline || (locale === "ar" ? "ليلى & عمر" : "Layla & Omar")}
              </div>
              {recipientName && (
                <div className="text-[10px] text-[#4B5563] mt-1 line-clamp-1">
                  {locale === "ar" ? `مرحباً بك: ${recipientName}` : `Guest: ${recipientName}`}
                </div>
              )}
            </div>

            {/* Envelope Flap (Top Triangular Fold) */}
            <div
              className={`absolute top-0 left-0 right-0 h-1/2 origin-top transition-transform duration-700 ease-in-out z-10 ${
                isOpening ? "-rotate-x-180" : "rotate-x-0"
              }`}
              style={{
                transformStyle: "preserve-3d",
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                background: "linear-gradient(180deg, #F9F6F0 0%, #EDE6D8 100%)",
                boxShadow: "0 6px 12px rgba(0,0,0,0.08)",
                borderBottom: "1px solid #D8AE7F",
              }}
            />

            {/* Silk Ribbon - Horizontal Satin Band across middle */}
            <div className="absolute inset-y-0 inset-x-0 flex items-center justify-between z-20 pointer-events-none">
              {/* Left Ribbon Piece */}
              <div
                className={`w-1/2 h-8 bg-gradient-to-r from-[#F5EFE6] via-[#E8DEC8] to-[#DFCBB2] shadow-md border-y border-[#D5CBB5] transition-all duration-700 ease-out origin-left ${
                  isOpening ? "-translate-x-full -rotate-12 opacity-0" : "translate-x-0"
                }`}
              />
              {/* Right Ribbon Piece */}
              <div
                className={`w-1/2 h-8 bg-gradient-to-l from-[#F5EFE6] via-[#E8DEC8] to-[#DFCBB2] shadow-md border-y border-[#D5CBB5] transition-all duration-700 ease-out origin-right ${
                  isOpening ? "translate-x-full rotate-12 opacity-0" : "translate-x-0"
                }`}
              />
            </div>

            {/* Silk Bow & Ivory Wax Seal Medallion in Center with Specular Foil Sweep */}
            <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none">
              <div
                className={`relative w-20 h-20 rounded-full transition-all duration-500 flex items-center justify-center ${
                  isOpening ? "scale-0 opacity-0 rotate-45" : "scale-100 group-hover:scale-105"
                }`}
              >
                {/* Filigree Halo Ring */}
                <div className="absolute -inset-2.5 rounded-full border border-[#D5B490]/60 pointer-events-none" />
                <div className="absolute -inset-2 bg-gradient-to-b from-[#F5EFE6] to-[#E3D3BA] rounded-full blur-[1px] opacity-70" />

                {/* Wax Seal Body */}
                <div className="relative w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-[#FAF7F2] via-[#E8DEC8] to-[#D5CBB5] p-1 shadow-[0_8px_20px_rgba(188,147,104,0.45)] border border-[#CDBE9F] flex items-center justify-center">
                  <WaxSealSpecSweep />
                  <div className="relative z-10 w-full h-full rounded-full border-2 border-dashed border-[#B8A484]/70 flex flex-col items-center justify-center p-1 text-center bg-[#FDFBF7]">
                    <BrandLogo variant="icon" width={18} height={22} />
                    <span className="text-[7px] font-black text-[#92400E] mt-0.5 tracking-tight font-arabic">
                      {locale === "ar" ? "إنفايليكس" : "INVAILIX"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
           VARIANT 2: FLORAL EMBOSSED ENVELOPE (بستان الورد)
           ======================================================== */}
        {variant === "FLORAL_ENVELOPE" && (
          <div
            onClick={handleOpen}
            className={`relative w-full max-w-[340px] aspect-[4/3] rounded-2xl bg-[#F8F5EE] border-2 border-[#D8C7A5] shadow-[0_20px_50px_rgba(0,0,0,0.7)] cursor-pointer group transition-all duration-500 hover:scale-[1.02] overflow-hidden ${
              isOpening ? "scale-[0.98]" : ""
            }`}
          >
            {/* Floral Pattern Watermark */}
            <div className="absolute inset-2 rounded-xl border border-[#C5B390]/50 pointer-events-none flex items-center justify-center">
              <span className="text-[9px] text-[#A69372]/60 font-serif tracking-widest uppercase">
                BOTANICAL EMBOSSED EDITION
              </span>
            </div>

            {/* Inner Card Preview */}
            <div
              className={`absolute inset-x-4 top-4 bottom-4 rounded-xl bg-white border border-[#E5DEC9] p-4 flex flex-col items-center justify-center text-center transition-all duration-700 ${
                isOpening ? "-translate-y-8 shadow-xl" : "translate-y-0"
              }`}
            >
              <span className="text-[10px] text-[#065F46] font-bold uppercase font-arabic">
                {locale === "ar" ? "بستان الورد والياسمين" : "Botanical Romance"}
              </span>
              <CalligraphicEntranceMotif expanded={isOpening} tone="dark" />
              <div className="text-sm sm:text-base font-bold text-[#1F2937] font-amiri font-arabic">
                {coupleNames || headline || (locale === "ar" ? "ليلى & عمر" : "Layla & Omar")}
              </div>
            </div>

            {/* Envelope Flap with Floral Edge */}
            <div
              className={`absolute top-0 left-0 right-0 h-1/2 origin-top transition-transform duration-700 ease-in-out z-10 ${
                isOpening ? "-rotate-x-180" : "rotate-x-0"
              }`}
              style={{
                transformStyle: "preserve-3d",
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                background: "linear-gradient(180deg, #F3ECE0 0%, #E2D3BE 100%)",
                borderBottom: "1.5px solid #BC9368",
              }}
            />

            {/* Crimson Wax Seal Medallion with Filigree Halo & Specular Foil Sweep */}
            <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none">
              <div
                className={`relative w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-[#A82B3E] via-[#851E2E] to-[#59101C] p-1 shadow-[0_8px_25px_rgba(133,30,46,0.55)] flex items-center justify-center transition-all duration-500 ${
                  isOpening ? "scale-0 opacity-0 rotate-90" : "scale-100 group-hover:scale-105"
                }`}
              >
                <span className="pointer-events-none absolute -inset-1 rounded-full border border-[#D5B490]/55" />
                <WaxSealSpecSweep />
                <div className="relative z-10 w-full h-full rounded-full border border-[#D97706]/60 flex flex-col items-center justify-center p-1 text-center bg-[#721523]">
                  <Heart className="w-4 h-4 text-[#FDE68A] fill-[#FDE68A]" />
                  <span className="text-[7px] font-bold text-[#FDE68A] mt-0.5 font-arabic">
                    {locale === "ar" ? "مختومة بالحب" : "WITH LOVE"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
           VARIANT 3: ISLAMIC PALACE DOORS (بوابة محراب الأندلسية)
           ======================================================== */}
        {variant === "PALACE_DOORS" && (
          <div
            onClick={handleOpen}
            className="relative w-full max-w-[340px] aspect-[4/5] rounded-3xl overflow-hidden bg-[#161413] border-2 border-[#BC9368]/60 shadow-[0_20px_50px_rgba(0,0,0,0.9)] cursor-pointer group transition-transform duration-500 hover:scale-[1.02]"
            style={{ perspective: "1000px" }}
          >
            {/* Background Inner Palace Ballroom preview with Arabesque Arch Silhouette */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#1E1B18] to-[#0A0A0A] flex flex-col items-center justify-center p-6 text-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/cinema/princess_palace_arch.webp"
                alt=""
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${
                  isOpening ? "scale-105 opacity-75" : "scale-100 opacity-30"
                }`}
              />
              {/* Arabesque Pointed Arch Filigree Silhouette */}
              <svg
                viewBox="0 0 280 340"
                className="pointer-events-none absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)] opacity-75"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M24 328 V142 C24 84 82 32 140 16 C198 32 256 84 256 142 V328"
                  stroke="#D5B490"
                  strokeWidth="1.5"
                  strokeOpacity="0.65"
                />
                <path
                  d="M34 320 V146 C34 94 86 46 140 30 C194 46 246 94 246 146 V320"
                  stroke="#BC9368"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  strokeOpacity="0.55"
                />
              </svg>
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-12 h-12 rounded-full border border-[#BC9368] flex items-center justify-center mb-2.5 bg-[#0C0A0A]/80 shadow-lg">
                  <BrandLogo variant="icon" width={26} height={32} />
                </div>
                <CalligraphicEntranceMotif expanded={isOpening} tone="gold" />
                <h3 className="text-base sm:text-lg font-bold text-white font-amiri font-arabic">
                  {coupleNames || headline || (locale === "ar" ? "أهلاً ومرحباً بكم" : "Welcome to the Celebration")}
                </h3>
                <p className="text-xs text-[#D5B490] mt-1 font-arabic">
                  {locale === "ar" ? "شرفتمونا بحضوركم الكريم" : "Honored by your gracious presence"}
                </p>
              </div>
            </div>

            {/* Volumetric Warm Gold Light Leak widening between Palace Doors */}
            <div
              className={`pointer-events-none absolute inset-y-4 left-1/2 -translate-x-1/2 z-[15] blur-md transition-all duration-900 ${
                isOpening ? "w-32 opacity-95" : "w-1.5 opacity-45 group-hover:w-3 group-hover:opacity-75"
              }`}
              style={{
                background:
                  "linear-gradient(180deg, rgba(253,230,138,0) 0%, rgba(253,230,138,0.8) 50%, rgba(253,230,138,0) 100%)",
              }}
              aria-hidden="true"
            />

            {/* Left Door Leaf */}
            <div
              className={`absolute top-0 bottom-0 left-0 w-1/2 origin-left bg-gradient-to-r from-[#2A2622] via-[#221F1C] to-[#1B1917] border-r border-[#BC9368]/60 z-10 transition-transform duration-900 ease-out p-3 flex flex-col justify-between ${
                isOpening ? "-rotate-y-85 opacity-30" : "rotate-y-0"
              }`}
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="w-full h-full rounded-tl-2xl border border-[#BC9368]/35 p-2 flex flex-col justify-center items-end relative overflow-hidden">
                <div className="absolute inset-2 rounded-tl-xl border border-dashed border-[#D5B490]/25 pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_right,_var(--tw-gradient-stops))] from-[#BC9368]/20 via-transparent to-transparent pointer-events-none" />
                {/* Left Door Ring Handle */}
                <div className="w-6 h-10 rounded-full border-2 border-[#BC9368] shadow-md my-auto mr-0.5 bg-[#0C0A0A] flex items-center justify-center relative z-10">
                  <div className="w-2 h-4 rounded-full bg-[#BC9368]/60" />
                </div>
              </div>
            </div>

            {/* Right Door Leaf */}
            <div
              className={`absolute top-0 bottom-0 right-0 w-1/2 origin-right bg-gradient-to-l from-[#2A2622] via-[#221F1C] to-[#1B1917] border-l border-[#BC9368]/60 z-10 transition-transform duration-900 ease-out p-3 flex flex-col justify-between ${
                isOpening ? "rotate-y-85 opacity-30" : "rotate-y-0"
              }`}
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="w-full h-full rounded-tr-2xl border border-[#BC9368]/35 p-2 flex flex-col justify-center items-start relative overflow-hidden">
                <div className="absolute inset-2 rounded-tr-xl border border-dashed border-[#D5B490]/25 pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_left,_var(--tw-gradient-stops))] from-[#BC9368]/20 via-transparent to-transparent pointer-events-none" />
                {/* Right Door Ring Handle */}
                <div className="w-6 h-10 rounded-full border-2 border-[#BC9368] shadow-md my-auto ml-0.5 bg-[#0C0A0A] flex items-center justify-center relative z-10">
                  <div className="w-2 h-4 rounded-full bg-[#BC9368]/60" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
           VARIANT 4: VELVET POCKET & POLAROID PHOTO (مخمل أتيلييه)
           ======================================================== */}
        {variant === "VELVET_POCKET" && (
          <div
            onClick={handleOpen}
            className={`relative w-full max-w-[340px] aspect-[4/5] rounded-3xl bg-[#2D0B12] border-2 border-[#D8AE7F]/70 shadow-[0_20px_50px_rgba(0,0,0,0.85)] cursor-pointer group transition-all duration-500 hover:scale-[1.02] overflow-hidden ${
              isOpening ? "scale-[0.98]" : ""
            }`}
          >
            {/* Velvet Texture Glow */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#4E1420]/80 via-[#2D0B12] to-[#160508] pointer-events-none" />

            {/* Couple Polaroid Photo Tucked Inside */}
            <div
              className={`absolute inset-x-8 top-8 h-56 rounded-xl bg-white p-3 shadow-[0_18px_40px_rgba(0,0,0,0.75)] flex flex-col items-center justify-between transition-all duration-700 ${
                isOpening ? "-translate-y-16 scale-105 shadow-[0_26px_55px_rgba(0,0,0,0.9)]" : "translate-y-0"
              }`}
            >
              <div className="w-full flex-1 rounded-lg bg-gradient-to-b from-[#FAF7F2] to-[#EBE4D5] border border-[#DDD5C5] flex flex-col items-center justify-center p-2 text-center overflow-hidden relative">
                {couplePhotoUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={couplePhotoUrl}
                      alt={coupleNames || (locale === "ar" ? "صورة العروسين" : "Couple Portrait")}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-2 text-center">
                      <span className="text-xs font-bold text-white font-amiri font-arabic block drop-shadow">
                        {coupleNames || headline || (locale === "ar" ? "ليلى & عمر" : "Layla & Omar")}
                      </span>
                      <span className="text-[9px] text-[#FDE68A] block">
                        {formatStageEventDate(eventDate, locale)}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <Heart className="w-7 h-7 text-[#92400E]/70 mb-1" />
                    <CalligraphicEntranceMotif expanded={isOpening} tone="dark" />
                    <span className="text-xs font-bold text-[#111827] font-amiri font-arabic">
                      {coupleNames || headline || (locale === "ar" ? "ليلى & عمر" : "Layla & Omar")}
                    </span>
                    <span className="text-[9px] text-[#6B7280] mt-0.5">
                      {formatStageEventDate(eventDate, locale)}
                    </span>
                  </>
                )}
              </div>
              <div className="text-[10px] font-handwriting text-[#374151] pt-1 font-arabic">
                {locale === "ar" ? "معاً نحو بداية رحلتنا الأبدية" : "Save The Date"}
              </div>
            </div>

            {/* Velvet Pocket Hem with Gold Foil Stamped Crest Line */}
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#1F070C] via-[#2D0B12] to-[#3B0E17] border-t-2 border-[#D8AE7F] shadow-[0_-8px_20px_rgba(0,0,0,0.6)] flex flex-col items-center justify-end p-4 z-10 overflow-hidden">
              <div className="absolute top-3 inset-x-6 flex items-center justify-center gap-2 pointer-events-none">
                <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D8AE7F]/70 to-[#FDE68A]" />
                <span className="text-[9px] font-mono tracking-[0.22em] text-[#FDE68A]/90 uppercase">
                  ◇ ATELIER ◇
                </span>
                <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D8AE7F]/70 to-[#FDE68A]" />
              </div>
              <span className="text-[11px] font-bold text-[#D8AE7F] font-arabic tracking-wider uppercase">
                {locale === "ar" ? "مخمل أتيلييه الفاخر" : "Velvet Atelier Edition"}
              </span>
              <span className="text-[9px] text-[#F4E8DB]/60 mt-0.5">
                {locale === "ar" ? "اضغط لسحب صورة الدعوة والفتح" : "Tap to reveal invitation"}
              </span>
            </div>
          </div>
        )}

        {/* ========================================================
           VARIANT 5: ROYAL GOLD ENVELOPE (الظرف الملكي المذهب)
           ======================================================== */}
        {variant === "ROYAL_ENVELOPE" && (
          <div
            onClick={handleOpen}
            className={`relative w-full max-w-[340px] aspect-[4/3] rounded-2xl bg-[#161413] border-2 border-[#BC9368]/60 shadow-[0_20px_50px_rgba(0,0,0,0.9)] cursor-pointer group transition-transform duration-500 hover:scale-[1.02] overflow-hidden ${
              isOpening ? "scale-[0.98]" : ""
            }`}
          >
            <div className="absolute inset-2 rounded-xl border border-[#BC9368]/25 pointer-events-none" />

            {/* Envelope Flap (Top triangular fold) */}
            <div
              className={`absolute top-0 left-0 right-0 h-1/2 origin-top transition-transform duration-700 ease-in-out z-10 ${
                isOpening ? "-rotate-x-180" : "rotate-x-0"
              }`}
              style={{
                transformStyle: "preserve-3d",
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                background: "linear-gradient(180deg, #25221F 0%, #161413 100%)",
                borderBottom: "1px solid rgba(188,147,104,0.45)",
              }}
            />

            {/* Recipient Ribbon Header */}
            <div className="absolute top-4 inset-x-4 text-center z-0">
              <span className="text-[10px] tracking-wider text-[#BC9368] uppercase font-semibold">
                {locale === "ar" ? "دعوة حضور خاصة ومميزة" : "Official Invitation"}
              </span>
              {recipientName && (
                <h4 className="text-sm font-bold text-white mt-1 drop-shadow-sm font-arabic">
                  {recipientName}
                </h4>
              )}
            </div>

            {/* Inner Card Preview */}
            <div
              className={`absolute inset-x-4 bottom-4 top-14 rounded-xl bg-gradient-to-b from-[#211E1B] to-[#121110] border border-[#BC9368]/45 p-4 flex flex-col items-center justify-center text-center transition-all duration-700 ${
                isOpening ? "-translate-y-10 shadow-2xl" : "translate-y-0"
              }`}
            >
              <div className="w-10 h-10 rounded-full border border-[#BC9368]/50 flex items-center justify-center mb-1.5 bg-[#0C0A0A]">
                <BrandLogo variant="icon" width={22} height={28} />
              </div>

              <CalligraphicEntranceMotif expanded={isOpening} tone="gold" />

              <div className="text-xs font-bold text-[#F4E8DB] font-amiri font-arabic line-clamp-1">
                {coupleNames || headline || (locale === "ar" ? "حفل زفاف مبارك وميمون" : "Bespoke Celebration")}
              </div>

              {hostsText && (
                <div className="text-[9px] text-[#D4D0CD]/75 mt-1 line-clamp-1 font-arabic">
                  {hostsText}
                </div>
              )}
            </div>

            {/* Wax Seal Medallion in Center with Filigree Halo & Specular Foil Sweep */}
            <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
              <div
                className={`relative w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-full overflow-hidden bg-gradient-to-tr from-[#977351] via-[#BC9368] to-[#E4D3C4] p-1 shadow-[0_6px_25px_rgba(188,147,104,0.6)] flex items-center justify-center transition-all duration-500 ${
                  isOpening ? "scale-0 opacity-0" : "scale-100 group-hover:scale-110"
                }`}
              >
                <span className="pointer-events-none absolute -inset-1 rounded-full border border-[#FDE68A]/50" />
                <WaxSealSpecSweep />
                <div className="relative z-10 w-full h-full rounded-full bg-[#161413] border border-[#BC9368] flex flex-col items-center justify-center p-2 text-center shadow-inner">
                  <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
                  <span className="text-[8px] font-bold text-[#D5B490] mt-1 font-arabic">
                    {locale === "ar" ? "ختم إنفايليكس" : "SEAL"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
           VARIANT 6: SILK CURTAINS & ROSE BOUQUET BLOOM (ستائر الحرير والورود)
           ======================================================== */}
        {variant === "SILK_CURTAINS" && (
          <div
            onClick={handleOpen}
            className="relative w-full max-w-[360px] aspect-[3/4] rounded-3xl border-2 border-[#BC9368]/70 bg-[#16120F] shadow-[0_24px_65px_rgba(0,0,0,0.9)] cursor-pointer group overflow-hidden"
          >
            {/* Revealed Inner Film / Hand in Hand Scene turning from monochrome into color bloom */}
            <div className="absolute inset-0">
              <video
                src={openerVideoUrl || "/videos/themes/opener_silk_curtains.mp4"}
                poster={coverImageUrl || "/images/themes/royal_showcase_ballroom.webp"}
                autoPlay
                loop
                muted
                playsInline
                className={`w-full h-full object-cover transition-all duration-1000 ${
                  isOpening ? "scale-105 brightness-110" : "scale-100 brightness-95"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/50 flex flex-col items-center justify-center p-5 text-center">
                <Sparkles className="w-6 h-6 text-[#FDE68A] mb-1.5 animate-pulse" />
                <CalligraphicEntranceMotif expanded={isOpening} tone="gold" />
                <div className="text-xl font-black text-white font-amiri font-arabic line-clamp-1 drop-shadow-lg">
                  {coupleNames || headline || (locale === "ar" ? "دعوة فاخرة" : "Royal Celebration")}
                </div>
                {hostsText && (
                  <div className="text-xs text-[#F4E8DB] mt-1.5 line-clamp-2 font-arabic drop-shadow">
                    {hostsText}
                  </div>
                )}
              </div>
            </div>

            {/* Left Draped Sheer Tulle Silk Curtain + Translucent Secondary Organza Layer */}
            <div
              className={`absolute inset-y-0 left-0 w-1/2 bg-[repeating-linear-gradient(90deg,rgba(253,251,247,0.92)_0px,rgba(235,223,204,0.92)_16px,rgba(255,255,255,0.96)_32px)] border-r-4 border-dotted border-[#D5B490] shadow-2xl transition-all duration-1000 ease-in-out z-10 overflow-hidden ${
                isOpening ? "-translate-x-full -rotate-3 opacity-20" : "translate-x-0"
              }`}
            >
              <div className="absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.5)_0%,transparent_45%,rgba(213,180,144,0.28)_100%)] backdrop-blur-[1px] pointer-events-none" />
              {CURTAIN_FLORAL_FLECKS.filter((f) => f.side === "left").map((fleck) => (
                <svg
                  key={fleck.id}
                  viewBox="0 0 24 28"
                  aria-hidden="true"
                  className="invailix-curtain-float pointer-events-none absolute opacity-75"
                  style={{
                    top: `${fleck.topPct}%`,
                    left: `${fleck.offsetPct}%`,
                    width: `${fleck.sizePx}px`,
                    height: `${fleck.sizePx * 1.15}px`,
                    color: fleck.color,
                    transform: `rotate(${fleck.rotateDeg}deg)`,
                  }}
                >
                  <path d="M12 2 C19 4, 22 14, 12 26 C2 14, 5 4, 12 2 Z" fill="currentColor" />
                </svg>
              ))}
            </div>

            {/* Right Draped Sheer Tulle Silk Curtain + Translucent Secondary Organza Layer */}
            <div
              className={`absolute inset-y-0 right-0 w-1/2 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.96)_0px,rgba(235,223,204,0.92)_16px,rgba(253,251,247,0.92)_32px)] border-l-4 border-dotted border-[#D5B490] shadow-2xl transition-all duration-1000 ease-in-out z-10 overflow-hidden ${
                isOpening ? "translate-x-full rotate-3 opacity-20" : "translate-x-0"
              }`}
            >
              <div className="absolute inset-0 bg-[linear-gradient(235deg,rgba(255,255,255,0.5)_0%,transparent_45%,rgba(213,180,144,0.28)_100%)] backdrop-blur-[1px] pointer-events-none" />
              {CURTAIN_FLORAL_FLECKS.filter((f) => f.side === "right").map((fleck) => (
                <svg
                  key={fleck.id}
                  viewBox="0 0 24 28"
                  aria-hidden="true"
                  className="invailix-curtain-float pointer-events-none absolute opacity-75"
                  style={{
                    top: `${fleck.topPct}%`,
                    right: `${fleck.offsetPct}%`,
                    width: `${fleck.sizePx}px`,
                    height: `${fleck.sizePx * 1.15}px`,
                    color: fleck.color,
                    transform: `rotate(${fleck.rotateDeg}deg)`,
                  }}
                >
                  <path d="M12 2 C19 4, 22 14, 12 26 C2 14, 5 4, 12 2 Z" fill="currentColor" />
                </svg>
              ))}
            </div>

            {/* Center Blooming Rose Bouquet & Pearl Clasp */}
            <div
              className={`absolute inset-0 z-20 flex flex-col items-center justify-center transition-all duration-700 ${
                isOpening ? "scale-150 opacity-0 pointer-events-none" : "scale-100 group-hover:scale-105 cursor-pointer"
              }`}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpen();
                }}
                className="relative flex flex-col items-center cursor-pointer focus:outline-none"
              >
                <span className="pointer-events-none absolute -inset-3 rounded-full border-2 border-[#FDA4AF]/60 animate-ping" />
                <div className="relative overflow-hidden w-24 h-24 rounded-full bg-gradient-to-br from-[#FFF9FA] via-[#FDE8EE] to-[#F3E2D2] border-2 border-[#BC9368] shadow-[0_14px_35px_rgba(188,147,104,0.7)] flex flex-col items-center justify-center p-2 text-center">
                  <WaxSealSpecSweep />
                  <Sparkles className="relative z-10 w-6 h-6 text-[#BC9368] mb-1" />
                  <span className="relative z-10 text-[10px] font-extrabold text-[#3D2E20] font-arabic leading-tight">
                    {locale === "ar" ? "المس لفتح الستائر" : "OPEN CURTAINS"}
                  </span>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
           VARIANT 7: GOLD SCRATCH FOIL COVER (الخدش الذهبي)
           ======================================================== */}
        {variant === "GOLD_SCRATCH" && (
          <div className="relative w-full max-w-[340px] aspect-[4/3] rounded-2xl border-2 border-[#BC9368]/65 bg-[#12100E] shadow-[0_20px_50px_rgba(0,0,0,0.85)] overflow-hidden">
            {/* Hidden Gold Typography Underneath Foil */}
            <div className="absolute inset-0 p-5 flex flex-col items-center justify-center text-center bg-[radial-gradient(circle_at_center,#2A2117,#0D0B0A)]">
              <Sparkles className="w-6 h-6 text-[#FDE68A] mb-1 animate-pulse" />
              <CalligraphicEntranceMotif expanded={isOpening} tone="gold" />
              <div className="text-base font-black text-white font-amiri font-arabic line-clamp-1">
                {coupleNames || headline || (locale === "ar" ? "دعوتكم جاهزة" : "Your Invitation Awaits")}
              </div>
              {recipientName && (
                <div className="text-xs text-[#D5B490] mt-1 font-arabic">{recipientName}</div>
              )}
              <button
                type="button"
                onClick={handleOpen}
                className="mt-3 px-4 py-1.5 rounded-full bg-[#BC9368] text-[#0C0A0A] text-xs font-bold cursor-pointer"
              >
                {locale === "ar" ? "دخول الدعوة" : "Enter"}
              </button>
            </div>

            {/* Interactive Canvas Metallic Scratch Layer */}
            <canvas
              ref={goldScratchCanvasRef}
              width={360}
              height={270}
              onPointerDown={(e) => {
                goldScratchDraggingRef.current = true;
                (e.currentTarget as HTMLCanvasElement).setPointerCapture?.(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!goldScratchDraggingRef.current) return;
                const c = goldScratchCanvasRef.current;
                const ctx = c?.getContext("2d");
                if (!c || !ctx) return;
                const rect = c.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * c.width;
                const y = ((e.clientY - rect.top) / rect.height) * c.height;
                ctx.globalCompositeOperation = "destination-out";
                ctx.beginPath();
                ctx.arc(x, y, 26, 0, Math.PI * 2);
                ctx.fill();
                goldScratchHitsRef.current += 1;
                if (goldScratchHitsRef.current >= 14) {
                  goldScratchDraggingRef.current = false;
                  handleOpen();
                }
              }}
              onPointerUp={() => {
                goldScratchDraggingRef.current = false;
              }}
              className={`absolute inset-0 w-full h-full cursor-crosshair touch-none z-20 transition-opacity duration-500 ${
                isOpening ? "opacity-0 pointer-events-none" : "opacity-100"
              }`}
            />
          </div>
        )}

        {/* ========================================================
           VARIANT 8: ROYAL PARCHMENT SCROLL (اللفافة الملكية)
           ======================================================== */}
        {variant === "ROYAL_SCROLL" && (
          <div
            onClick={handleOpen}
            className="relative w-full max-w-[330px] aspect-[4/3] rounded-2xl border border-[#BC9368]/60 bg-gradient-to-b from-[#1E1914] to-[#0D0B09] shadow-[0_20px_50px_rgba(0,0,0,0.85)] cursor-pointer group flex flex-col items-center justify-center p-5 overflow-hidden"
          >
            {/* Top Rolled Golden Rod */}
            <div
              className={`w-[92%] h-5 rounded-full bg-gradient-to-b from-[#F4E8DB] via-[#BC9368] to-[#7D5C3C] shadow-lg transition-all duration-700 z-10 ${
                isOpening ? "-translate-y-12" : "translate-y-0"
              }`}
            />
            {/* Parchment Inner Scroll Sheet */}
            <div
              className={`w-[84%] bg-gradient-to-b from-[#FAF3E8] to-[#EAE0CF] border-x border-[#BC9368]/60 px-4 py-4 flex flex-col items-center justify-center text-center transition-all duration-700 ${
                isOpening ? "h-[165px]" : "h-[108px]"
              }`}
            >
              <Sparkles className="w-4 h-4 text-[#977351]" />
              <CalligraphicEntranceMotif expanded={isOpening} tone="dark" />
              <div className="text-xs sm:text-sm font-black text-[#1E1914] font-amiri font-arabic line-clamp-1">
                {coupleNames || headline || (locale === "ar" ? "مرسوم دعوة ملكي" : "Royal Scroll")}
              </div>
              {recipientName && (
                <div className="text-[10px] text-[#7D5C3C] font-bold mt-1 font-arabic">{recipientName}</div>
              )}
            </div>
            {/* Bottom Rolled Golden Rod */}
            <div
              className={`w-[92%] h-5 rounded-full bg-gradient-to-b from-[#F4E8DB] via-[#BC9368] to-[#7D5C3C] shadow-lg transition-all duration-700 z-10 ${
                isOpening ? "translate-y-12" : "translate-y-0"
              }`}
            />
          </div>
        )}

        {/* Action Prompt with Pulsing Gold Button */}
        <div className="text-center space-y-2 mt-5">
          <button
            onClick={handleOpen}
            disabled={isOpening}
            className="group relative inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] font-bold text-xs sm:text-sm shadow-[0_4px_25px_rgba(188,147,104,0.45)] hover:shadow-[0_6px_30px_rgba(188,147,104,0.7)] transition-all transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-[#0C0A0A]" />
            <span>
              {isOpening
                ? locale === "ar"
                  ? "جارٍ فتح الدعوة بسلاسة..."
                  : "Opening invitation..."
                : variant === "SILK_RIBBON"
                ? locale === "ar"
                  ? "اضغط لفض شريط الحرير والختم الملكي"
                  : "Tap to untie ribbon & open"
                : variant === "FLORAL_ENVELOPE"
                ? locale === "ar"
                  ? "اضغط لفض الختم القرمزي وفتح الدعوة"
                  : "Tap to break seal & open"
                : variant === "PALACE_DOORS"
                ? locale === "ar"
                  ? "اضغط لفتح بوابة القصر الملكية"
                  : "Tap to open palace doors"
                : variant === "VELVET_POCKET"
                ? locale === "ar"
                  ? "اضغط لسحب صورة الدعوة والمخمل"
                  : "Tap to reveal velvet invitation"
                : variant === "SILK_CURTAINS"
                ? locale === "ar"
                  ? "المس لإزاحة ستائر الحرير الملكية"
                  : "Touch to part the silk curtains"
                : variant === "GOLD_SCRATCH"
                ? locale === "ar"
                  ? "اكشط الغلاف أو اضغط للفتح الفوري"
                  : "Scratch gold foil or tap to open"
                : variant === "ROYAL_SCROLL"
                ? locale === "ar"
                  ? "افرد اللفافة الملكية لقراءة الدعوة"
                  : "Unroll royal scroll invitation"
                : locale === "ar"
                ? "اضغط لفض الختم وفتح الدعوة"
                : "Tap to unseal invitation"}
            </span>
          </button>

          <p className="text-[11px] text-[#D4D0CD]/70 font-arabic">
            {locale === "ar"
              ? "تجربة حركية سلسة مصممة لإبهار ضيوفك من اللحظة الأولى"
              : "Smooth motion crafted to enchant your guests from the very first tap"}
          </p>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="w-full flex items-center justify-center gap-2 z-10 pt-2 border-t border-[#5A5759]/25 text-[10px] text-[#ABA49D]">
        <span>INVAILIX BESPOKE INVITATION SYSTEM</span>
        <span>•</span>
        <span>{locale === "ar" ? "تجربة دعوات زفاف رقمية متكاملة" : "Digital Wedding Experience"}</span>
      </div>

      <style jsx>{`
        @keyframes invailixSealFoilSweep {
          0% {
            transform: translateX(-140%) rotate(25deg);
          }
          45%, 100% {
            transform: translateX(160%) rotate(25deg);
          }
        }
        @keyframes invailixCurtainFloat {
          0%, 100% {
            transform: translateY(0px);
            opacity: 0.68;
          }
          50% {
            transform: translateY(-5px);
            opacity: 0.95;
          }
        }
        @keyframes invailixStageSpark {
          0%, 100% {
            opacity: 0.25;
            transform: scale(0.8);
          }
          50% {
            opacity: 0.9;
            transform: scale(1.25);
          }
        }
        :global(.invailix-foil-sweep) {
          background: linear-gradient(
            115deg,
            transparent 30%,
            rgba(255, 248, 230, 0.65) 50%,
            transparent 70%
          );
          animation: invailixSealFoilSweep 3.8s ease-in-out infinite;
        }
        .invailix-curtain-float {
          animation: invailixCurtainFloat 5.2s ease-in-out infinite;
        }
        .invailix-stage-spark {
          animation: invailixStageSpark 4.2s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          :global(.invailix-foil-sweep),
          .invailix-curtain-float,
          .invailix-stage-spark {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
