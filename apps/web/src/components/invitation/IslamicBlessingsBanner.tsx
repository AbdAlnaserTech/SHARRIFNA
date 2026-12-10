"use client";

import React from "react";
import { Heart, Sparkles } from "lucide-react";
import {
  resolveOccasionBlessing,
  type OccasionBlessingCategory,
  type OccasionBlessingSpec,
} from "@sharrifna/shared";

export { resolveOccasionBlessing, type OccasionBlessingCategory, type OccasionBlessingSpec };

export interface IslamicBlessingsBannerProps {
  locale?: "ar" | "en";
  accentColor?: string;
  variant?: "ivory" | "dark";
  occasionType?: string;
}

/**
 * Context-aware Quranic blessing & auspicious prayer ornament strip for invitations.
 * Only weddings & engagements show Surah Ar-Rum; graduations, conferences, Eid,
 * birthdays, and kids celebrations receive their own tailored blessing.
 */
export function IslamicBlessingsBanner({
  locale = "ar",
  accentColor = "#BC9368",
  variant = "dark",
  occasionType,
}: IslamicBlessingsBannerProps) {
  const isAr = locale === "ar";
  const isIvory = variant === "ivory";
  const blessing = resolveOccasionBlessing(occasionType);

  return (
    <div
      className={`rounded-3xl p-6 sm:p-8 border text-center space-y-3 shadow-xl max-w-2xl mx-auto transition-colors ${
        isIvory
          ? "border-[#D8C7AE] bg-gradient-to-b from-[#FAF5EC] via-[#FFFDF8] to-[#F3EBD9]"
          : "border-[#BC9368]/40 bg-gradient-to-b from-[#1D1815]/95 via-[#14110F]/95 to-[#1A1512]/95"
      }`}
      data-testid="islamic-blessings-banner"
      data-occasion-category={blessing.category}
    >
      <div
        className={`inline-flex items-center gap-2 text-xs font-bold tracking-wide ${
          isIvory ? "text-[#8C6436]" : "text-[#D5B490]"
        }`}
      >
        <Sparkles className="w-3.5 h-3.5" style={{ color: accentColor }} />
        <span>{blessing.bismillahAr}</span>
        <Sparkles className="w-3.5 h-3.5" style={{ color: accentColor }} />
      </div>

      <blockquote
        className={`text-sm sm:text-base font-arabic leading-loose px-2 ${
          isIvory ? "text-[#3B2E22] font-semibold" : "text-[#FBF8F3]"
        }`}
      >
        {isAr ? blessing.quoteAr : blessing.quoteEn}
      </blockquote>

      <div
        className={`text-[11px] font-semibold font-arabic ${
          isIvory ? "text-[#6E5840]" : "text-[#D5B490]/90"
        }`}
      >
        {isAr ? blessing.subAr : blessing.subEn}
      </div>

      <div className="flex items-center justify-center gap-2.5 pt-1">
        <span className="w-12 h-px" style={{ backgroundColor: `${accentColor}66` }} />
        {blessing.isMarriage ? (
          <Heart className="w-3.5 h-3.5 fill-[#FB7185]/35 text-[#FB7185]" />
        ) : (
          <Sparkles className="w-3.5 h-3.5" style={{ color: accentColor }} />
        )}
        <span className="w-12 h-px" style={{ backgroundColor: `${accentColor}66` }} />
      </div>
    </div>
  );
}
