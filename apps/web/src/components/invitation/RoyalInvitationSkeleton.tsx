"use client";

import React from "react";
import { Sparkles, Sun, Moon } from "lucide-react";

/**
 * Architectural gold shimmer skeleton replacing blank spinner on public invitation routes.
 */
export function RoyalInvitationSkeleton({ locale = "ar" }: { locale?: "ar" | "en" }) {
  const isAr = locale === "ar";
  return (
    <div
      className="min-h-screen bg-[#110F0E] text-[#FFFFFF] flex flex-col items-center justify-center px-4 py-10"
      data-testid="royal-invitation-skeleton"
    >
      <div className="w-full max-w-md rounded-3xl border border-[#BC9368]/35 bg-gradient-to-b from-[#1E1A16] to-[#13110F] p-6 sm:p-8 space-y-6 shadow-[0_25px_70px_rgba(0,0,0,0.8)] animate-pulse">
        {/* Top Crest & Seal Shimmer */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full border-2 border-[#BC9368]/45 bg-[#2A231C] flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-[#BC9368]/70" />
          </div>
          <div className="h-3 w-36 rounded-full bg-[#BC9368]/25" />
        </div>

        {/* Envelope Arch Placeholder */}
        <div className="mx-auto w-full aspect-[4/3] max-w-[300px] rounded-t-[140px] rounded-b-2xl border border-[#BC9368]/30 bg-gradient-to-b from-[#2A221B] to-[#161310] flex flex-col items-center justify-center p-5 space-y-3">
          <div className="h-4 w-44 rounded-full bg-[#D5B490]/20" />
          <div className="h-3 w-28 rounded-full bg-white/10" />
          <div className="w-14 h-14 rounded-full border border-[#BC9368]/40 bg-[#BC9368]/15 mt-2" />
        </div>

        {/* Countdown 4-Tile Shimmer */}
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-14 rounded-xl bg-[#1F1B17] border border-[#BC9368]/20"
            />
          ))}
        </div>

        <p className="text-center text-xs font-arabic text-[#D5B490]/85">
          {isAr ? "جارٍ تجهيز بطاقة دعوتكم الفاخرة..." : "Preparing your royal invitation..."}
        </p>
      </div>
    </div>
  );
}

/**
 * Compact header toggle switching guest invitation paper between Warm Ivory and Royal Dark Gold.
 */
export function PaperModeTogglePill({
  paperMode,
  onChange,
  locale = "ar",
}: {
  paperMode: "ivory" | "dark";
  onChange: (mode: "ivory" | "dark") => void;
  locale?: "ar" | "en";
}) {
  const isAr = locale === "ar";
  return (
    <div
      className="inline-flex items-center p-0.5 rounded-xl bg-[#1A1714] border border-[#BC9368]/40 shrink-0 whitespace-nowrap"
      role="group"
      aria-label={isAr ? "نمط العرض" : "Invitation theme mode"}
    >
      <button
        type="button"
        onClick={() => onChange("ivory")}
        data-testid="guest-paper-mode-ivory-btn"
        className={`min-h-[34px] inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
          paperMode === "ivory"
            ? "bg-[#FAF6EE] text-[#3B2E22] shadow"
            : "text-[#D4D0CD] hover:text-white"
        }`}
      >
        <Sun className="w-3 h-3 text-[#BC9368] shrink-0" />
        <span className="sm:hidden">{isAr ? "عاجي" : "Ivory"}</span>
        <span className="hidden sm:inline">{isAr ? "عاجي ورقي" : "Ivory"}</span>
      </button>
      <button
        type="button"
        onClick={() => onChange("dark")}
        data-testid="guest-paper-mode-dark-btn"
        className={`min-h-[34px] inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
          paperMode === "dark"
            ? "bg-[#BC9368] text-[#0C0A0A] shadow"
            : "text-[#D4D0CD] hover:text-white"
        }`}
      >
        <Moon className="w-3 h-3 shrink-0" />
        <span className="sm:hidden">{isAr ? "ليلي" : "Dark"}</span>
        <span className="hidden sm:inline">{isAr ? "ليلي ملكي" : "Dark"}</span>
      </button>
    </div>
  );
}
