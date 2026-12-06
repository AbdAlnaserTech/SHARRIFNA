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
}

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
        day: String(parsed.getDate()).padStart(2, "0"),
        month: String(parsed.getMonth() + 1).padStart(2, "0"),
        year: String(parsed.getFullYear()),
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
  accentColor,
  revealed,
  onReveal,
  variant = "dark",
}: {
  value: string;
  label: string;
  accentColor: string;
  revealed: boolean;
  onReveal: () => void;
  variant?: "ivory" | "dark";
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const scratchedCountRef = useRef(0);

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
    ctx.fillStyle = "rgba(18, 15, 12, 0.72)";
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
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border select-none flex items-center justify-center ${
          variant === "ivory"
            ? "shadow-[0_6px_18px_rgba(140,100,54,0.18)] bg-gradient-to-b from-[#FFFDF9] to-[#F3EBD9]"
            : "shadow-[0_8px_24px_rgba(0,0,0,0.5)] bg-gradient-to-b from-[#231D18] to-[#12100E]"
        }`}
        style={{ borderColor: `${accentColor}77` }}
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
}: ScratchDateRevealProps) {
  const parts = parseDateParts(eventDate, day, month, year);
  const [revealedCards, setRevealedCards] = useState<[boolean, boolean, boolean]>([false, false, false]);

  const allRevealed = revealedCards.every(Boolean);

  const revealIndex = (idx: 0 | 1 | 2) => {
    setRevealedCards((prev) => {
      const next: [boolean, boolean, boolean] = [...prev];
      next[idx] = true;
      return next;
    });
  };

  const isIvory = variant === "ivory";

  return (
    <div
      data-testid="scratch-date-reveal"
      className={`w-full max-w-md mx-auto rounded-2xl border p-4 sm:p-5 text-center space-y-3 shadow-xl transition-colors ${
        isIvory ? "border-[#D8C7AE] bg-[#FFFDF8]" : "border-[#BC9368]/35 bg-[#141210]/90"
      }`}
    >
      <div className={`inline-flex items-center gap-1.5 text-xs font-bold ${isIvory ? "text-[#8C6436]" : "text-[#D5B490]"}`}>
        <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
        <span>
          {locale === "ar"
            ? "✦ اكشط البطاقات لتكشف موعد المناسبة ✦"
            : "✦ Scratch the gold cards to reveal our date ✦"}
        </span>
      </div>

      <div className="flex items-center justify-center gap-3 sm:gap-4" dir="ltr">
        <ScratchSingleCard
          value={parts.day}
          label={locale === "ar" ? "اليوم" : "Day"}
          accentColor={accentColor}
          revealed={revealedCards[0]}
          onReveal={() => revealIndex(0)}
          variant={variant}
        />
        <ScratchSingleCard
          value={parts.month}
          label={locale === "ar" ? "الشهر" : "Month"}
          accentColor={accentColor}
          revealed={revealedCards[1]}
          onReveal={() => revealIndex(1)}
          variant={variant}
        />
        <ScratchSingleCard
          value={parts.year}
          label={locale === "ar" ? "السنة" : "Year"}
          accentColor={accentColor}
          revealed={revealedCards[2]}
          onReveal={() => revealIndex(2)}
          variant={variant}
        />
      </div>

      {!allRevealed ? (
        <button
          type="button"
          onClick={() => setRevealedCards([true, true, true])}
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold underline underline-offset-4 transition cursor-pointer ${
            isIvory ? "text-[#6E5840] hover:text-[#3B2E22]" : "text-[#D4D0CD]/85 hover:text-[#BC9368]"
          }`}
        >
          <Eye className="w-3 h-3" />
          <span>{locale === "ar" ? "كشف الموعد مباشرة" : "Reveal date instantly"}</span>
        </button>
      ) : (
        <div className={`text-[11px] font-bold animate-fadeIn ${isIvory ? "text-emerald-700" : "text-emerald-400"}`}>
          {locale === "ar" ? "✨ ننتظر حضوركم وتشريفكم في هذا اليوم المميز" : "✨ Save the date — we can't wait to celebrate with you"}
        </div>
      )}
    </div>
  );
}
