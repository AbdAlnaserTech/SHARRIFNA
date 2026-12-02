"use client";

import React, { useState, useEffect, useRef } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { Sparkles, ArrowRight, ArrowLeft, RotateCcw, Heart, Eye, Volume2, VolumeX } from "lucide-react";
import { BrandLogo } from "../brand/BrandLogo";
import { ScratchDateReveal } from "./ScratchDateReveal";
import type { ParticleMood } from "@sharrifna/shared";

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
  headline?: string;
  eventDate?: string;
  children: React.ReactNode;
  allowVariantSwitch?: boolean;
  defaultOpened?: boolean;
  showScratchDateReveal?: boolean;
  onOpen?: () => void;
  onSkip?: () => void;
}

export function InvitationOpeningExperience({
  variant: initialVariant = "SILK_RIBBON",
  particleMood = "GOLD_DUST",
  recipientName,
  hostsText,
  coupleNames,
  couplePhotoUrl,
  coverImageUrl,
  headline,
  eventDate,
  children,
  allowVariantSwitch = true,
  defaultOpened = false,
  showScratchDateReveal = false,
  onOpen,
  onSkip,
}: InvitationOpeningExperienceProps) {
  const { locale, direction } = useDirection();
  const [variant, setVariant] = useState<OpenerVariant>(initialVariant);
  const [isOpening, setIsOpening] = useState(false);
  const [isOpened, setIsOpened] = useState(defaultOpened);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const goldScratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const goldScratchDraggingRef = useRef(false);
  const goldScratchHitsRef = useRef(0);
  const [sparkles, setSparkles] = useState<
    Array<{ id: number; destX: number; destY: number; size: number; color: string; duration: number }>
  >([]);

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
      const angle = Math.random() * Math.PI * 2;
      const distance = 35 + Math.random() * 125;
      return {
        id: Date.now() + i,
        destX: Math.cos(angle) * distance,
        destY:
          particleMood === "FLOATING_BALLOONS"
            ? -(45 + Math.random() * 130)
            : Math.sin(angle) * distance - (15 + Math.random() * 35),
        size: particleMood === "FLOATING_BALLOONS" ? 10 + Math.random() * 12 : 4 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)] || "#D8AE7F",
        duration: particleMood === "FLOATING_BALLOONS" ? 0.9 + Math.random() * 0.6 : 0.55 + Math.random() * 0.5,
      };
    });
    setSparkles(newSparkles);
    setTimeout(() => setSparkles([]), 1200);
  };

  // Sync with prop change if initialVariant changes
  useEffect(() => {
    setVariant(initialVariant);
  }, [initialVariant]);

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

  // Check for prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setReducedMotion(true);
      setIsOpened(true);
    }

    const handleChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) setIsOpened(true);
    };

    mediaQuery.addEventListener?.("change", handleChange);
    return () => mediaQuery.removeEventListener?.("change", handleChange);
  }, []);

  const handleOpen = () => {
    if (isOpened || isOpening) return;

    // Trigger luxury audio chime and gold particles
    playLuxuryChime();
    burstSparkles();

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

  // If already opened, render the invitation with a subtle replay badge
  if (isOpened) {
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
          <div className="flex items-center gap-2">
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
          <div className="p-4 sm:p-5 bg-[#0E0D0C] border-t border-[#BC9368]/25">
            <ScratchDateReveal eventDate={eventDate} locale={locale === "en" ? "en" : "ar"} />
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
      {/* Background Ambient Glow */}
      <div
        className={`absolute inset-0 pointer-events-none ${
          particleMood === "FIREWORKS_SPARKS"
            ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#C084FC]/25 via-[#0C0A0A]/85 to-black"
            : particleMood === "ROSE_PETALS"
            ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#FB7185]/22 via-[#0C0A0A]/85 to-black"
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
              onClick={() => setVariant("SILK_RIBBON")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "SILK_RIBBON"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "شريط الحرير" : "Silk Ribbon"}
            </button>
            <button
              onClick={() => setVariant("FLORAL_ENVELOPE")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "FLORAL_ENVELOPE"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "بستان الورد" : "Botanical"}
            </button>
            <button
              onClick={() => setVariant("PALACE_DOORS")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "PALACE_DOORS"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "بوابة محراب" : "Palace Doors"}
            </button>
            <button
              onClick={() => setVariant("VELVET_POCKET")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "VELVET_POCKET"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "مخمل أتيلييه" : "Velvet Pocket"}
            </button>
            <button
              onClick={() => setVariant("ROYAL_ENVELOPE")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "ROYAL_ENVELOPE"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "الظرف المذهب" : "Gold Envelope"}
            </button>
            <button
              onClick={() => setVariant("SILK_CURTAINS")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "SILK_CURTAINS"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "ستائر الحرير" : "Silk Curtains"}
            </button>
            <button
              onClick={() => setVariant("GOLD_SCRATCH")}
              className={`px-2.5 py-1 rounded-full font-semibold transition-all ${
                variant === "GOLD_SCRATCH"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "اكشط واكشف" : "Gold Scratch"}
            </button>
            <button
              onClick={() => setVariant("ROYAL_SCROLL")}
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
              <span className="text-[10px] tracking-widest text-[#92400E] uppercase font-bold font-arabic mb-1">
                {locale === "ar" ? "دعوة زفاف مبارك" : "Royal Wedding Invitation"}
              </span>
              <div className="text-sm font-bold text-[#1F2937] font-arabic line-clamp-1">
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

            {/* Silk Bow & Ivory Wax Seal Medallion in Center */}
            <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none">
              <div
                className={`relative w-20 h-20 rounded-full transition-all duration-500 flex items-center justify-center ${
                  isOpening ? "scale-0 opacity-0 rotate-45" : "scale-100 group-hover:scale-105"
                }`}
              >
                {/* Simulated Silk Ribbon Knot tails */}
                <div className="absolute -inset-2 bg-gradient-to-b from-[#F5EFE6] to-[#E3D3BA] rounded-full blur-[1px] opacity-70" />

                {/* Wax Seal Body */}
                <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#FAF7F2] via-[#E8DEC8] to-[#D5CBB5] p-1 shadow-[0_8px_20px_rgba(188,147,104,0.45)] border border-[#CDBE9F] flex items-center justify-center">
                  <div className="w-full h-full rounded-full border-2 border-dashed border-[#B8A484]/70 flex flex-col items-center justify-center p-1 text-center bg-[#FDFBF7]">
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
              <div className="text-sm font-bold text-[#1F2937] font-arabic mt-1">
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

            {/* Crimson Wax Seal Medallion */}
            <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none">
              <div
                className={`w-16 h-16 rounded-full bg-gradient-to-br from-[#A82B3E] via-[#851E2E] to-[#59101C] p-1 shadow-[0_8px_25px_rgba(133,30,46,0.55)] flex items-center justify-center transition-all duration-500 ${
                  isOpening ? "scale-0 opacity-0 rotate-90" : "scale-100 group-hover:scale-105"
                }`}
              >
                <div className="w-full h-full rounded-full border border-[#D97706]/60 flex flex-col items-center justify-center p-1 text-center bg-[#721523]">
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
            {/* Background Inner Room preview */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#1E1B18] to-[#0A0A0A] flex flex-col items-center justify-center p-6 text-center">
              <div className="w-12 h-12 rounded-full border border-[#BC9368] flex items-center justify-center mb-3 bg-[#0C0A0A]/80 shadow-lg">
                <BrandLogo variant="icon" width={26} height={32} />
              </div>
              <h3 className="text-base font-bold text-white font-arabic">
                {coupleNames || headline || (locale === "ar" ? "أهلاً ومرحباً بكم" : "Welcome to the Celebration")}
              </h3>
              <p className="text-xs text-[#D5B490] mt-1 font-arabic">
                {locale === "ar" ? "شرفتمونا بحضوركم الكريم" : "Honored by your gracious presence"}
              </p>
            </div>

            {/* Left Door Leaf */}
            <div
              className={`absolute top-0 bottom-0 left-0 w-1/2 origin-left bg-gradient-to-r from-[#2A2622] via-[#221F1C] to-[#1B1917] border-r border-[#BC9368]/60 z-10 transition-transform duration-900 ease-out p-3 flex flex-col justify-between ${
                isOpening ? "-rotate-y-85 opacity-30" : "rotate-y-0"
              }`}
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="w-full h-full rounded-tl-2xl border border-[#BC9368]/30 p-2 flex flex-col justify-center items-end relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_right,_var(--tw-gradient-stops))] from-[#BC9368]/15 via-transparent to-transparent pointer-events-none" />
                {/* Left Door Ring Handle */}
                <div className="w-6 h-10 rounded-full border-2 border-[#BC9368] shadow-md my-auto mr-0.5 bg-[#0C0A0A] flex items-center justify-center">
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
              <div className="w-full h-full rounded-tr-2xl border border-[#BC9368]/30 p-2 flex flex-col justify-center items-start relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_left,_var(--tw-gradient-stops))] from-[#BC9368]/15 via-transparent to-transparent pointer-events-none" />
                {/* Right Door Ring Handle */}
                <div className="w-6 h-10 rounded-full border-2 border-[#BC9368] shadow-md my-auto ml-0.5 bg-[#0C0A0A] flex items-center justify-center">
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
              className={`absolute inset-x-8 top-8 h-56 rounded-xl bg-white p-3 shadow-2xl flex flex-col items-center justify-between transition-all duration-700 ${
                isOpening ? "-translate-y-16 scale-105" : "translate-y-0"
              }`}
            >
              <div className="w-full flex-1 rounded-lg bg-gradient-to-b from-[#FAF7F2] to-[#EBE4D5] border border-[#DDD5C5] flex flex-col items-center justify-center p-2 text-center overflow-hidden relative">
                {couplePhotoUrl ? (
                  <>
                    <img
                      src={couplePhotoUrl}
                      alt={coupleNames || (locale === "ar" ? "صورة العروسين" : "Couple Portrait")}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-2 text-center">
                      <span className="text-xs font-bold text-white font-arabic block drop-shadow">
                        {coupleNames || headline || (locale === "ar" ? "ليلى & عمر" : "Layla & Omar")}
                      </span>
                      <span className="text-[9px] text-[#FDE68A] block">
                        {eventDate ? new Date(eventDate).toLocaleDateString() : "May 18, 2027"}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <Heart className="w-8 h-8 text-[#92400E]/70 mb-1" />
                    <span className="text-xs font-bold text-[#111827] font-arabic">
                      {coupleNames || headline || (locale === "ar" ? "ليلى & عمر" : "Layla & Omar")}
                    </span>
                    <span className="text-[9px] text-[#6B7280] mt-0.5">
                      {eventDate ? new Date(eventDate).toLocaleDateString() : "May 18, 2027"}
                    </span>
                  </>
                )}
              </div>
              <div className="text-[10px] font-handwriting text-[#374151] pt-1 font-arabic">
                {locale === "ar" ? "معاً نحو بداية رحلتنا الأبدية" : "Save The Date"}
              </div>
            </div>

            {/* Velvet Pocket Hem (Bottom half that holds the photo) */}
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#1F070C] via-[#2D0B12] to-[#3B0E17] border-t-2 border-[#D8AE7F] shadow-[0_-8px_20px_rgba(0,0,0,0.6)] flex flex-col items-center justify-end p-4 z-10">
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
            className={`relative w-full max-w-[340px] aspect-[4/3] rounded-2xl bg-[#161413] border-2 border-[#BC9368]/60 shadow-[0_20px_50px_rgba(0,0,0,0.9)] cursor-pointer group transition-transform duration-500 hover:scale-[1.02] ${
              isOpening ? "scale-[0.98]" : ""
            }`}
          >
            <div className="absolute inset-2 rounded-xl border border-[#BC9368]/20 pointer-events-none" />

            {/* Envelope Flap (Top triangular fold) */}
            <div
              className={`absolute top-0 left-0 right-0 h-1/2 origin-top transition-transform duration-700 ease-in-out z-10 ${
                isOpening ? "-rotate-x-180" : "rotate-x-0"
              }`}
              style={{
                transformStyle: "preserve-3d",
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                background: "linear-gradient(180deg, #25221F 0%, #161413 100%)",
                borderBottom: "1px solid rgba(188,147,104,0.4)",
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
              className={`absolute inset-x-4 bottom-4 top-14 rounded-xl bg-gradient-to-b from-[#211E1B] to-[#121110] border border-[#BC9368]/40 p-4 flex flex-col items-center justify-center text-center transition-all duration-700 ${
                isOpening ? "-translate-y-10 shadow-2xl" : "translate-y-0"
              }`}
            >
              <div className="w-10 h-10 rounded-full border border-[#BC9368]/50 flex items-center justify-center mb-2 bg-[#0C0A0A]">
                <BrandLogo variant="icon" width={22} height={28} />
              </div>

              <div className="text-[11px] text-[#D5B490] font-arabic line-clamp-1">
                {coupleNames || headline || (locale === "ar" ? "حفل زفاف مبارك وميمون" : "Bespoke Celebration")}
              </div>

              {hostsText && (
                <div className="text-[9px] text-[#D4D0CD]/75 mt-1 line-clamp-1 font-arabic">
                  {hostsText}
                </div>
              )}
            </div>

            {/* Wax Seal Medallion in Center */}
            <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
              <div
                className={`w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-[#977351] via-[#BC9368] to-[#E4D3C4] p-1 shadow-[0_6px_25px_rgba(188,147,104,0.6)] flex items-center justify-center transition-all duration-500 ${
                  isOpening ? "scale-0 opacity-0" : "scale-100 group-hover:scale-110"
                }`}
              >
                <div className="w-full h-full rounded-full bg-[#161413] border border-[#BC9368] flex flex-col items-center justify-center p-2 text-center shadow-inner">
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
           VARIANT 6: SILK CURTAINS & FLORAL CLASP (ستائر الحرير والتول)
           ======================================================== */}
        {variant === "SILK_CURTAINS" && (
          <div
            onClick={handleOpen}
            className="relative w-full max-w-[340px] aspect-[4/3] rounded-2xl border-2 border-[#BC9368]/60 bg-[#16120F] shadow-[0_20px_50px_rgba(0,0,0,0.85)] cursor-pointer group overflow-hidden"
          >
            {/* Revealed Inner Invitation Card Underneath */}
            <div className="absolute inset-3 rounded-xl bg-gradient-to-b from-[#FAF5EE] to-[#EFE6D8] border border-[#BC9368]/40 p-4 flex flex-col items-center justify-center text-center">
              <Sparkles className="w-5 h-5 text-[#977351] mb-1" />
              <div className="text-sm font-black text-[#1A1614] font-arabic line-clamp-1">
                {coupleNames || headline || (locale === "ar" ? "دعوة فاخرة" : "Royal Celebration")}
              </div>
              {hostsText && (
                <div className="text-[10px] text-stone-600 mt-1 line-clamp-1 font-arabic">
                  {hostsText}
                </div>
              )}
            </div>

            {/* Left Draped Silk Curtain */}
            <div
              className={`absolute inset-y-0 left-0 w-1/2 bg-[repeating-linear-gradient(90deg,#F5EFE6_0px,#E6DACB_14px,#FDFBF8_28px)] border-r border-[#BC9368]/60 shadow-2xl transition-transform duration-1000 ease-in-out z-10 ${
                isOpening ? "-translate-x-full" : "translate-x-0"
              }`}
            />

            {/* Right Draped Silk Curtain */}
            <div
              className={`absolute inset-y-0 right-0 w-1/2 bg-[repeating-linear-gradient(90deg,#FDFBF8_0px,#E6DACB_14px,#F5EFE6_28px)] border-l border-[#BC9368]/60 shadow-2xl transition-transform duration-1000 ease-in-out z-10 ${
                isOpening ? "translate-x-full" : "translate-x-0"
              }`}
            />

            {/* Center Bouquet / Pearl Tie Medallion */}
            <div
              className={`absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none transition-all duration-500 ${
                isOpening ? "scale-125 opacity-0" : "scale-100"
              }`}
            >
              <div className="w-20 h-20 rounded-full bg-white/95 border-2 border-[#BC9368] shadow-[0_10px_30px_rgba(188,147,104,0.65)] flex flex-col items-center justify-center p-2 text-center">
                <Heart className="w-5 h-5 text-[#B55D78] fill-[#B55D78]/25 mb-0.5" />
                <span className="text-[9px] font-bold text-[#3D2E20] font-arabic leading-tight">
                  {locale === "ar" ? "افتح الستار" : "TOUCH"}
                </span>
              </div>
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
              <Sparkles className="w-6 h-6 text-[#FDE68A] mb-2 animate-pulse" />
              <div className="text-base font-black text-white font-arabic line-clamp-1">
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
              <Sparkles className="w-4 h-4 text-[#977351] mb-1" />
              <div className="text-xs font-black text-[#1E1914] font-arabic line-clamp-1">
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
      <div className="w-full flex items-center justify-center gap-2 z-10 pt-2 border-t border-[#5A5759]/20 text-[10px] text-[#5A5759]">
        <span>INVAILIX BESPOKE INVITATION SYSTEM</span>
        <span>•</span>
        <span>{locale === "ar" ? "تجربة دعوات زفاف رقمية متكاملة" : "Digital Wedding Experience"}</span>
      </div>
    </div>
  );
}
