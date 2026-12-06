"use client";

import React, { useEffect, useState } from "react";
import type { ParticleMood } from "@sharrifna/shared";
import { Sparkles, X } from "lucide-react";
import { AmbientParticlesCanvas } from "./AmbientParticlesCanvas";

export interface BotanicalBloomStageProps {
  particleMood?: ParticleMood;
  accentColor?: string;
  locale?: "ar" | "en";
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
}

/**
 * Full-viewport enchanted celebration backdrop providing:
 * 1) Continuous drifting botanical rose petals & gold stardust behind scroll flow
 * 2) Scroll-linked golden reading ribbon along top viewport
 * 3) Interactive rose & blessing burst whenever triggered by unsealing or the dock button
 */
export function BotanicalBloomStage({
  particleMood = "ROSE_PETALS",
  accentColor = "#BC9368",
  locale = "ar",
  bloomTrigger = 0,
  children,
}: BotanicalBloomStageProps) {
  const isAr = locale === "ar";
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

  // Celebratory Rose Petal & Barakah Burst whenever bloomTrigger increments
  useEffect(() => {
    if (bloomTrigger <= 0) return;
    const palette = ["#FB7185", "#FDA4AF", "#F43F5E", "#FDE68A", "#FECDD3", accentColor];
    const petals: BloomPetal[] = Array.from({ length: 28 }, (_, idx) => ({
      id: Date.now() + idx,
      leftPct: 4 + ((idx * 3.4) % 92),
      delayMs: (idx % 7) * 90,
      durationMs: 2200 + (idx % 5) * 420,
      sizePx: 14 + (idx % 4) * 5,
      rotateDeg: -140 + idx * 27,
      color: palette[idx % palette.length] || "#FB7185",
    }));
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

      {/* Persistent Drifting Rose Petals & Stardust Ambient Canvas */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <AmbientParticlesCanvas
          particleMood={particleMood}
          accentColor={accentColor}
          density={42}
        />
        {/* Ambient Radial Warm Lighting Corners */}
        <div className="absolute -top-28 -right-28 w-96 h-96 rounded-full bg-[#BC9368]/10 blur-3xl" />
        <div className="absolute bottom-10 -left-24 w-80 h-80 rounded-full bg-[#FB7185]/10 blur-3xl" />
      </div>

      {/* Celebratory Unseal Rose Petal Rain */}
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
                filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.35))",
                animation: `invailixPetalFall ${p.durationMs}ms cubic-bezier(0.25, 0.46, 0.45, 0.94) ${p.delayMs}ms forwards`,
                transform: `rotate(${p.rotateDeg}deg)`,
              }}
            >
              <path
                d="M12 2 C19 4, 22 14, 12 26 C2 14, 5 4, 12 2 Z"
                fill="currentColor"
                opacity="0.92"
              />
            </svg>
          ))}
        </div>
      )}

      {/* Floating Arabic Blessing Pill ("البركة والتبريك") positioned cleanly without overlapping top nav/replay */}
      {showBlessingToast && (
        <div
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 max-w-[92vw] px-3.5 sm:px-5 py-2 rounded-full bg-[#181411]/95 border border-[#BC9368]/70 shadow-[0_12px_36px_rgba(0,0,0,0.8)] backdrop-blur-md flex items-center gap-2 text-[11px] sm:text-sm font-bold text-[#FDE68A] font-arabic animate-fadeIn pointer-events-auto"
          data-testid="blessing-bloom-toast"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FB7185] shrink-0" />
          <span className="truncate sm:whitespace-nowrap">
            {isAr
              ? "بارك الله لهما وبارك عليهما وجمع بينهما في خير"
              : "May God bless them & unite them in eternal joy"}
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
      `}</style>
    </div>
  );
}
