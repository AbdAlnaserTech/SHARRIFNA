"use client";

import React, { useEffect, useState } from "react";
import type { ParticleMood } from "@sharrifna/shared";
import { resolveOccasionBlessing } from "@sharrifna/shared";
import { Sparkles, X } from "lucide-react";
import { AmbientParticlesCanvas } from "./AmbientParticlesCanvas";

export interface BotanicalBloomStageProps {
  particleMood?: ParticleMood;
  accentColor?: string;
  locale?: "ar" | "en";
  occasionType?: string;
  /** Incrementing number triggers a celebratory rose petal & blessing bloom */
  bloomTrigger?: number;
  children: React.ReactNode;
}

interface BloomPetal {
  id: number;
  leftPct: number;
  delayMs: number;
  durationMs: number;
  sizePx: number;
  rotateDeg: number;
  color: string;
  isGoldFleck: boolean;
}

const STAGE_SHIMMER_FLECKS = [
  { id: 1, topPct: 14, leftPct: 12, sizePx: 4, delayS: 0.2, durationS: 4.4 },
  { id: 2, topPct: 26, leftPct: 84, sizePx: 5, delayS: 1.1, durationS: 5.2 },
  { id: 3, topPct: 42, leftPct: 22, sizePx: 3, delayS: 2.0, durationS: 4.8 },
  { id: 4, topPct: 58, leftPct: 91, sizePx: 4, delayS: 0.7, durationS: 5.6 },
  { id: 5, topPct: 71, leftPct: 10, sizePx: 5, delayS: 1.8, durationS: 4.9 },
  { id: 6, topPct: 33, leftPct: 68, sizePx: 3, delayS: 2.5, durationS: 5.4 },
  { id: 7, topPct: 82, leftPct: 76, sizePx: 4, delayS: 0.5, durationS: 4.6 },
  { id: 8, topPct: 19, leftPct: 48, sizePx: 3, delayS: 1.4, durationS: 5.1 },
] as const;

/**
 * Full-viewport enchanted celebration backdrop providing:
 * 1) Continuous drifting botanical rose petals, luminous light-ray aura & gold stardust behind scroll flow
 * 2) Scroll-linked golden reading ribbon along top viewport
 * 3) Interactive rose & gold-leaf blessing burst whenever triggered by unsealing or the dock button
 */
export function BotanicalBloomStage({
  particleMood = "ROSE_PETALS",
  accentColor = "#BC9368",
  locale = "ar",
  occasionType,
  bloomTrigger = 0,
  children,
}: BotanicalBloomStageProps) {
  const isAr = locale === "ar";
  const inferredOccasion =
    occasionType ||
    (particleMood === "GOLD_CONFETTI"
      ? "GRADUATION"
      : particleMood === "FIREWORKS_SPARKS"
      ? "BIRTHDAY"
      : particleMood === "FLOATING_BALLOONS"
      ? "KIDS"
      : "WEDDING");
  const occasionBlessing = resolveOccasionBlessing(inferredOccasion);
  const [scrollPct, setScrollPct] = useState(0);
  const [activeBloom, setActiveBloom] = useState<BloomPetal[]>([]);
  const [showBlessingToast, setShowBlessingToast] = useState(false);

  // Track smooth vertical scroll progress bar
  useEffect(() => {
    if (typeof window === "undefined") return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        setScrollPct(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Celebratory Rose Petal, Gold Leaf & Barakah Burst whenever bloomTrigger increments
  useEffect(() => {
    if (bloomTrigger <= 0) return;
    const rosePalette = ["#FB7185", "#FDA4AF", "#F43F5E", "#FECDD3", accentColor];
    const goldPalette = ["#FDE68A", "#D4AF37", "#F5D08A", accentColor];
    const petals: BloomPetal[] = Array.from({ length: 32 }, (_, idx) => {
      const isGoldFleck = idx % 4 === 1;
      return {
        id: bloomTrigger * 100 + idx,
        leftPct: 3 + ((idx * 3.1) % 93),
        delayMs: (idx % 8) * 85,
        durationMs: 2200 + (idx % 5) * 400,
        sizePx: isGoldFleck ? 10 + (idx % 3) * 3 : 14 + (idx % 4) * 5,
        rotateDeg: -140 + idx * 27,
        color: isGoldFleck
          ? goldPalette[idx % goldPalette.length] || "#FDE68A"
          : rosePalette[idx % rosePalette.length] || "#FB7185",
        isGoldFleck,
      };
    });
    setActiveBloom(petals);
    setShowBlessingToast(true);

    const t1 = setTimeout(() => setShowBlessingToast(false), 3400);
    const t2 = setTimeout(() => setActiveBloom([]), 4200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [bloomTrigger, accentColor]);

  return (
    <div className="relative w-full min-h-screen" data-testid="botanical-bloom-stage">
      {/* Delicate Scroll-Linked Golden Progress Ribbon */}
      <div
        className="fixed top-0 inset-x-0 h-[3px] z-50 pointer-events-none bg-transparent"
        aria-hidden="true"
      >
        <div
          className="h-full transition-[width] duration-150 ease-out shadow-[0_0_12px_rgba(213,180,144,0.8)]"
          style={{
            width: `${scrollPct}%`,
            background: `linear-gradient(90deg, ${accentColor}, #FDE68A, #FB7185)`,
          }}
        />
      </div>

      {/* Persistent Drifting Rose Petals, Luminous Light-Ray Aura & Stardust Ambient Canvas */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <AmbientParticlesCanvas
          particleMood={particleMood}
          accentColor={accentColor}
          density={42}
        />
        {/* Deterministic Dream-Visuals Volumetric Diagonal Light-Ray Aura */}
        <div
          className="invailix-light-ray absolute -top-32 left-[14%] w-48 sm:w-72 h-[135vh] -rotate-[18deg] origin-top blur-2xl opacity-60"
          style={{
            background: `linear-gradient(180deg, ${accentColor}1C 0%, rgba(253,230,138,0.07) 45%, transparent 90%)`,
          }}
          aria-hidden="true"
        />
        <div
          className="invailix-light-ray-alt absolute -top-24 right-[16%] w-40 sm:w-64 h-[125vh] rotate-[16deg] origin-top blur-2xl opacity-50"
          style={{
            background: "linear-gradient(180deg, rgba(253,230,138,0.09) 0%, rgba(251,113,133,0.03) 50%, transparent 92%)",
          }}
          aria-hidden="true"
        />
        {/* Deterministic Ambient Starlight Flecks */}
        {STAGE_SHIMMER_FLECKS.map((fleck) => (
          <span
            key={fleck.id}
            aria-hidden="true"
            className="invailix-fleck-pulse absolute rounded-full"
            style={{
              top: `${fleck.topPct}%`,
              left: `${fleck.leftPct}%`,
              width: `${fleck.sizePx}px`,
              height: `${fleck.sizePx}px`,
              backgroundColor: "#FDE68A",
              boxShadow: `0 0 10px ${accentColor}`,
              animationDelay: `${fleck.delayS}s`,
              animationDuration: `${fleck.durationS}s`,
            }}
          />
        ))}
        {/* Ambient Radial Warm Lighting Corners */}
        <div className="absolute -top-28 -right-28 w-96 h-96 rounded-full bg-[#BC9368]/10 blur-3xl" />
        <div className="absolute bottom-10 -left-24 w-80 h-80 rounded-full bg-[#FB7185]/10 blur-3xl" />
      </div>

      {/* Celebratory Unseal Rose Petal & Gold Leaf Rain */}
      {activeBloom.length > 0 && (
        <div
          className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
          aria-hidden="true"
          data-testid="active-rose-bloom-burst"
        >
          {activeBloom.map((p) => (
            <svg
              key={p.id}
              viewBox="0 0 24 28"
              style={{
                position: "absolute",
                top: "-36px",
                left: `${p.leftPct}%`,
                width: `${p.sizePx}px`,
                height: `${p.sizePx * 1.15}px`,
                color: p.color,
                filter: p.isGoldFleck
                  ? "drop-shadow(0 0 8px rgba(253,230,138,0.65))"
                  : "drop-shadow(0 4px 8px rgba(0,0,0,0.35))",
                animation: `invailixPetalFall ${p.durationMs}ms cubic-bezier(0.25, 0.46, 0.45, 0.94) ${p.delayMs}ms forwards`,
                transform: `rotate(${p.rotateDeg}deg)`,
              }}
            >
              {p.isGoldFleck ? (
                <polygon points="12,2 21,14 12,26 3,14" fill="currentColor" opacity="0.9" />
              ) : (
                <path
                  d="M12 2 C19 4, 22 14, 12 26 C2 14, 5 4, 12 2 Z"
                  fill="currentColor"
                  opacity="0.92"
                />
              )}
            </svg>
          ))}
        </div>
      )}

      {/* Floating Arabic Blessing Pill ("البركة والتبريك") positioned safely above dock without overlapping top nav */}
      {showBlessingToast && (
        <div
          className="fixed bottom-24 sm:bottom-20 left-1/2 -translate-x-1/2 z-40 max-w-[92vw] px-3.5 sm:px-5 py-2 rounded-full bg-[#181411]/95 border border-[#D5B490]/75 shadow-[0_12px_36px_rgba(0,0,0,0.8)] backdrop-blur-md flex items-center gap-2 text-[11px] sm:text-sm font-bold text-[#FDE68A] font-arabic animate-fadeIn pointer-events-auto"
          data-testid="blessing-bloom-toast"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FB7185] shrink-0" />
          <span className="truncate sm:whitespace-nowrap">
            {isAr
              ? occasionBlessing.toastAr || "بارك الله لهما وبارك عليهما وجمع بينهما في خير"
              : occasionBlessing.toastEn}
          </span>
          <button
            type="button"
            onClick={() => setShowBlessingToast(false)}
            aria-label={isAr ? "إغلاق التنبيه" : "Dismiss"}
            className="w-6 h-6 rounded-full flex items-center justify-center text-[#D4D0CD] hover:text-white hover:bg-white/10 transition shrink-0 cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Page Content */}
      <div className="relative z-10">{children}</div>

      <style jsx>{`
        @keyframes invailixPetalFall {
          0% {
            opacity: 0;
            transform: translateY(-20px) rotate(0deg) scale(0.6);
          }
          12% {
            opacity: 1;
            transform: translateY(10vh) rotate(65deg) scale(1);
          }
          65% {
            opacity: 0.95;
            transform: translateY(62vh) translateX(28px) rotate(220deg) scale(1.05);
          }
          100% {
            opacity: 0;
            transform: translateY(104vh) translateX(-18px) rotate(360deg) scale(0.75);
          }
        }
        @keyframes invailixLightRayDrift {
          0%, 100% {
            opacity: 0.42;
            transform: translateY(0) scaleX(1) rotate(-18deg);
          }
          50% {
            opacity: 0.72;
            transform: translateY(10px) scaleX(1.08) rotate(-16deg);
          }
        }
        @keyframes invailixLightRayDriftAlt {
          0%, 100% {
            opacity: 0.36;
            transform: translateY(0) scaleX(1) rotate(16deg);
          }
          50% {
            opacity: 0.62;
            transform: translateY(-8px) scaleX(1.06) rotate(14deg);
          }
        }
        @keyframes invailixFleckPulse {
          0%, 100% {
            opacity: 0.15;
            transform: scale(0.75);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.25);
          }
        }
        .invailix-light-ray {
          animation: invailixLightRayDrift 9s ease-in-out infinite;
        }
        .invailix-light-ray-alt {
          animation: invailixLightRayDriftAlt 11s ease-in-out infinite;
        }
        .invailix-fleck-pulse {
          animation: invailixFleckPulse 4.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .invailix-light-ray,
          .invailix-light-ray-alt,
          .invailix-fleck-pulse {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
