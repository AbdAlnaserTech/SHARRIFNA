"use client";

import React, { useEffect, useRef, useState } from "react";
import { Sparkles, Eye } from "lucide-react";

export interface ScratchDateRevealProps {
  eventDate?: string | Date | null;
  day?: string;
  month?: string;
  year?: string;
  accentColor?: string;
  locale?: "ar" | "en";
  variant?: "ivory" | "dark";
  onRevealComplete?: () => void;
}

interface CelebrationParticle {
  id: number;
  tx: number;
  ty: number;
  rot: number;
  size: number;
  delayMs: number;
  kind: "petal" | "confetti";
  color: string;
}

const CELEBRATION_BURST_PARTICLES: CelebrationParticle[] = Array.from({ length: 24 }, (_, idx) => {
  const angleRad = ((idx * 15 + (idx % 3) * 4) * Math.PI) / 180;
  const radius = 58 + (idx % 4) * 22;
  const isPetal = idx % 3 === 1;
  const petalPalette = ["#FB7185", "#FDA4AF", "#F43F5E"];
  const goldPalette = ["#FDE68A", "#D4AF37", "#E7D3BC", "#BC9368"];
  return {
    id: idx,
    tx: Math.round(Math.cos(angleRad) * radius),
    ty: Math.round(Math.sin(angleRad) * (radius * 0.62)),
    rot: -135 + idx * 29,
    size: isPetal ? 11 + (idx % 3) * 2 : 7 + (idx % 3) * 2,
    delayMs: (idx % 6) * 35,
    kind: isPetal ? "petal" : "confetti",
    color: isPetal
      ? petalPalette[idx % petalPalette.length] || "#FB7185"
      : goldPalette[idx % goldPalette.length] || "#FDE68A",
  };
});

const CARD_SPARK_OFFSETS = [
  { id: 0, tx: -34, ty: -32 },
  { id: 1, tx: 34, ty: -30 },
  { id: 2, tx: -38, ty: 10 },
  { id: 3, tx: 38, ty: 12 },
  { id: 4, tx: -20, ty: 36 },
  { id: 5, tx: 22, ty: 34 },
] as const;

function parseDateParts(
  eventDate?: string | Date | null,
  explicitDay?: string,
  explicitMonth?: string,
  explicitYear?: string
): { day: string; month: string; year: string } {
  if (explicitDay && explicitMonth && explicitYear) {
    return { day: explicitDay, month: explicitMonth, year: explicitYear };
  }

  if (eventDate) {
    const parsed = new Date(eventDate);
    if (!Number.isNaN(parsed.getTime())) {
      return {
        day: String(parsed.getUTCDate()).padStart(2, "0"),
        month: String(parsed.getUTCMonth() + 1).padStart(2, "0"),
        year: String(parsed.getUTCFullYear()),
      };
    }

    const str = String(eventDate);
    const digits = str.match(/\d+/g);
    if (digits && digits.length >= 2) {
      const yearFound = digits.find((d) => d.length === 4) || "2027";
      const dayFound = digits.find((d) => d.length <= 2) || "15";
      return {
        day: dayFound.padStart(2, "0"),
        month: "12",
        year: yearFound,
      };
    }
  }

  return { day: "25", month: "12", year: "2026" };
}

function ScratchSingleCard({
  value,
  label,
  unitKey,
  accentColor,
  revealed,
  onReveal,
  variant = "dark",
  reducedMotion = false,
}: {
  value: string;
  label: string;
  unitKey: "day" | "month" | "year";
  accentColor: string;
  revealed: boolean;
  onReveal: () => void;
  variant?: "ivory" | "dark";
  reducedMotion?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const scratchedCountRef = useRef(0);
  const [cardBurst, setCardBurst] = useState(false);
  const wasRevealedRef = useRef(false);

  useEffect(() => {
    if (revealed && !wasRevealedRef.current) {
      wasRevealedRef.current = true;
      setCardBurst(true);
      const timer = setTimeout(() => setCardBurst(false), 1100);
      return () => clearTimeout(timer);
    }
    if (!revealed) {
      wasRevealedRef.current = false;
      setCardBurst(false);
    }
  }, [revealed]);

  useEffect(() => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Brushed metallic champagne-gold foil texture
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#E7D3BC");
    grad.addColorStop(0.35, accentColor || "#BC9368");
    grad.addColorStop(0.65, "#F6E7D4");
    grad.addColorStop(1, "#977351");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle filigree crosshatch
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1;
    for (let x = -h; x < w + h; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }

    // Center prompt sparkle
    ctx.fillStyle = "rgba(18, 15, 12, 0.78)";
    ctx.font = "700 13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦ اكشط", w / 2, h / 2);
  }, [accentColor, revealed]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();

    scratchedCountRef.current += 1;
    if (scratchedCountRef.current >= 14) {
      onReveal();
    }
  };

  return (
    <div className="relative flex flex-col items-center gap-1.5" data-testid={`scratch-card-${unitKey}`}>
      <div className="relative w-20 h-20 sm:w-24 sm:h-24">
        {/* Per-card zero-layout-shift golden reveal halo + sparks */}
        {cardBurst && (
          <div
            data-testid={`scratch-card-burst-${unitKey}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
          >
            <span
              className={`absolute inset-0 rounded-2xl border-2 ${
                reducedMotion ? "opacity-80" : "scratch-card-ring"
              }`}
              style={{
                borderColor: accentColor,
                boxShadow: `0 0 18px ${accentColor}88`,
              }}
            />
            {!reducedMotion &&
              CARD_SPARK_OFFSETS.map((sp) => (
                <span
                  key={sp.id}
                  className="scratch-card-spark absolute w-1.5 h-1.5 rounded-full"
                  style={
                    {
                      backgroundColor: sp.id % 2 === 0 ? "#FDE68A" : "#FDA4AF",
                      boxShadow: `0 0 6px ${accentColor}`,
                      "--tx": `${sp.tx}px`,
                      "--ty": `${sp.ty}px`,
                    } as React.CSSProperties
                  }
                />
              ))}
          </div>
        )}

        <div
          className={`relative w-full h-full rounded-2xl overflow-hidden border select-none flex items-center justify-center transition-shadow duration-500 ${
            variant === "ivory"
              ? "shadow-[0_6px_18px_rgba(140,100,54,0.18)] bg-gradient-to-b from-[#FFFDF9] to-[#F3EBD9]"
              : "shadow-[0_8px_24px_rgba(0,0,0,0.55)] bg-gradient-to-b from-[#231C16] to-[#16120F]"
          }`}
          style={{
            borderColor: revealed ? `${accentColor}CC` : `${accentColor}77`,
            boxShadow: revealed ? `0 0 16px ${accentColor}33` : undefined,
          }}
        >
          {/* Revealed Date Number */}
          <span
            className="text-2xl sm:text-3xl font-black font-serif tracking-wide tabular-nums"
            style={{ color: variant === "ivory" ? "#7D582C" : accentColor }}
          >
            {value}
          </span>

          {/* Scratchable Gold Foil Overlay */}
          {!revealed && (
            <canvas
              ref={canvasRef}
              width={120}
              height={120}
              aria-label={label}
              onPointerDown={(e) => {
                drawingRef.current = true;
                (e.currentTarget as HTMLCanvasElement).setPointerCapture?.(e.pointerId);
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!drawingRef.current) return;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                drawingRef.current = false;
              }}
              onClick={() => onReveal()}
              className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
            />
          )}
        </div>
      </div>
      <span className={`text-[11px] font-semibold ${variant === "ivory" ? "text-[#6E5840]" : "text-[#D4D0CD]"}`}>
        {label}
      </span>
    </div>
  );
}

export function ScratchDateReveal({
  eventDate,
  day,
  month,
  year,
  accentColor = "#BC9368",
  locale = "ar",
  variant = "dark",
  onRevealComplete,
}: ScratchDateRevealProps) {
  const parts = parseDateParts(eventDate, day, month, year);
  const [revealedCards, setRevealedCards] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const celebrationTriggeredRef = useRef(false);

  const allRevealed = revealedCards.every(Boolean);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handleChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener?.("change", handleChange);
    return () => mediaQuery.removeEventListener?.("change", handleChange);
  }, []);

  useEffect(() => {
    if (allRevealed && !celebrationTriggeredRef.current) {
      celebrationTriggeredRef.current = true;
      setCelebrationActive(true);
      onRevealComplete?.();
      const timer = setTimeout(() => setCelebrationActive(false), 1850);
      return () => clearTimeout(timer);
    }
    if (!allRevealed) {
      celebrationTriggeredRef.current = false;
    }
  }, [allRevealed, onRevealComplete]);

  const revealIndex = (idx: 0 | 1 | 2) => {
    setRevealedCards((prev) => {
      if (prev[idx]) return prev;
      const next: [boolean, boolean, boolean] = [...prev];
      next[idx] = true;
      return next;
    });
  };

  const revealAllDirect = () => {
    setRevealedCards([true, true, true]);
  };

  const isIvory = variant === "ivory";

  return (
    <div
      data-testid="scratch-date-reveal"
      className={`relative overflow-hidden w-full max-w-md mx-auto rounded-2xl border p-4 sm:p-5 text-center space-y-3 shadow-xl transition-colors ${
        isIvory
          ? "border-[#D8C7AE] bg-[#FAF6EE]"
          : "border-[#BC9368]/40 bg-[#16120F]/95"
      }`}
    >
      {/* Celebration Ring & Golden Confetti / Rose Petal Burst Overlay (Zero Layout Shift) */}
      {(celebrationActive || allRevealed) && (
        <div
          data-testid="scratch-celebration-burst"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden"
        >
          {/* Radiant Double Halo Celebration Ring */}
          <span
            className={`absolute w-56 h-28 sm:w-64 sm:h-32 rounded-full border-2 ${
              celebrationActive && !reducedMotion
                ? "scratch-celebration-ring"
                : "opacity-35"
            }`}
            style={{
              borderColor: `${accentColor}AA`,
              boxShadow: `0 0 28px ${accentColor}55, inset 0 0 18px ${accentColor}22`,
            }}
          />
          {celebrationActive && !reducedMotion && (
            <span
              className="scratch-celebration-ring-outer absolute w-64 h-32 sm:w-72 sm:h-36 rounded-full border"
              style={{
                borderColor: "rgba(253, 230, 138, 0.7)",
              }}
            />
          )}

          {/* Deterministic Confetti & Rose Petals */}
          {celebrationActive &&
            !reducedMotion &&
            CELEBRATION_BURST_PARTICLES.map((p) => (
              <svg
                key={p.id}
                viewBox="0 0 16 16"
                className="scratch-burst-particle absolute"
                style={
                  {
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    color: p.color,
                    animationDelay: `${p.delayMs}ms`,
                    "--tx": `${p.tx}px`,
                    "--ty": `${p.ty}px`,
                    "--rot": `${p.rot}deg`,
                  } as React.CSSProperties
                }
              >
                {p.kind === "petal" ? (
                  <path d="M8 1 C13 3, 15 9, 8 15 C1 9, 3 3, 8 1 Z" fill="currentColor" opacity="0.92" />
                ) : (
                  <polygon points="8,1 14,8 8,15 2,8" fill="currentColor" opacity="0.95" />
                )}
              </svg>
            ))}
        </div>
      )}

      <div
        className={`relative z-10 inline-flex items-center gap-1.5 text-xs font-bold font-amiri ${
          isIvory ? "text-[#7D582C]" : "text-[#D5B490]"
        }`}
      >
        <Sparkles className="w-3.5 h-3.5 text-[#BC9368] shrink-0" />
        <span>
          {locale === "ar"
            ? "✦ اكشط البطاقات لتكشف موعد المناسبة ✦"
            : "✦ Scratch the gold cards to reveal our date ✦"}
        </span>
      </div>

      <div className="relative z-10 flex items-center justify-center gap-3 sm:gap-4" dir="ltr">
        <ScratchSingleCard
          unitKey="day"
          value={parts.day}
          label={locale === "ar" ? "اليوم" : "Day"}
          accentColor={accentColor}
          revealed={revealedCards[0]}
          onReveal={() => revealIndex(0)}
          variant={variant}
          reducedMotion={reducedMotion}
        />
        <ScratchSingleCard
          unitKey="month"
          value={parts.month}
          label={locale === "ar" ? "الشهر" : "Month"}
          accentColor={accentColor}
          revealed={revealedCards[1]}
          onReveal={() => revealIndex(1)}
          variant={variant}
          reducedMotion={reducedMotion}
        />
        <ScratchSingleCard
          unitKey="year"
          value={parts.year}
          label={locale === "ar" ? "السنة" : "Year"}
          accentColor={accentColor}
          revealed={revealedCards[2]}
          onReveal={() => revealIndex(2)}
          variant={variant}
          reducedMotion={reducedMotion}
        />
      </div>

      <div className="relative z-10 min-h-[28px] flex items-center justify-center">
        {!allRevealed ? (
          <button
            type="button"
            data-testid="scratch-reveal-all-btn"
            onClick={revealAllDirect}
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold underline underline-offset-4 transition cursor-pointer ${
              isIvory ? "text-[#6E5840] hover:text-[#3B2E22]" : "text-[#D4D0CD]/85 hover:text-[#BC9368]"
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>{locale === "ar" ? "كشف الموعد مباشرة" : "Reveal date instantly"}</span>
          </button>
        ) : (
          <div
            data-testid="scratch-date-confirmed-message"
            className={`text-[11px] font-bold animate-fadeIn ${
              isIvory ? "text-emerald-700" : "text-emerald-400"
            }`}
          >
            {locale === "ar"
              ? "✨ ننتظر حضوركم وتشريفكم في هذا اليوم المميز"
              : "✨ Save the date — we can't wait to celebrate with you"}
          </div>
        )}
      </div>

      <style href="invailix-scratch-reveal" precedence="default">{`
        @keyframes scratchCelebrationRing {
          0% {
            opacity: 0.95;
            transform: scale(0.75);
          }
          55% {
            opacity: 0.85;
            transform: scale(1.06);
          }
          100% {
            opacity: 0.35;
            transform: scale(1.12);
          }
        }
        @keyframes scratchCelebrationRingOuter {
          0% {
            opacity: 0.85;
            transform: scale(0.8);
          }
          100% {
            opacity: 0;
            transform: scale(1.32);
          }
        }
        @keyframes scratchBurstParticle {
          0% {
            opacity: 0;
            transform: translate(0, 0) rotate(0deg) scale(0.45);
          }
          18% {
            opacity: 1;
          }
          75% {
            opacity: 0.9;
          }
          100% {
            opacity: 0;
            transform: translate(var(--tx), var(--ty)) rotate(var(--rot)) scale(1.05);
          }
        }
        @keyframes scratchCardRing {
          0% {
            opacity: 0.95;
            transform: scale(0.92);
          }
          100% {
            opacity: 0;
            transform: scale(1.25);
          }
        }
        @keyframes scratchCardSpark {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(0.5);
          }
          100% {
            opacity: 0;
            transform: translate(var(--tx), var(--ty)) scale(1.1);
          }
        }
        .scratch-celebration-ring {
          animation: scratchCelebrationRing 1.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .scratch-celebration-ring-outer {
          animation: scratchCelebrationRingOuter 1.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .scratch-burst-particle {
          animation: scratchBurstParticle 1.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .scratch-card-ring {
          animation: scratchCardRing 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .scratch-card-spark {
          animation: scratchCardSpark 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .scratch-celebration-ring,
          .scratch-celebration-ring-outer,
          .scratch-burst-particle,
          .scratch-card-ring,
          .scratch-card-spark {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
