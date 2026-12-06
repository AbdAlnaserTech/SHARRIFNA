"use client";

import React from "react";
import { Heart, Sparkles } from "lucide-react";

export interface IslamicBlessingsBannerProps {
  locale?: "ar" | "en";
  accentColor?: string;
}

/**
 * Sacred Quranic blessing & auspicious Arabic prayer ornament strip for invitations.
 */
export function IslamicBlessingsBanner({
  locale = "ar",
  accentColor = "#BC9368",
}: IslamicBlessingsBannerProps) {
  const isAr = locale === "ar";

  return (
    <div
      className="rounded-3xl p-6 sm:p-8 border border-[#BC9368]/40 bg-gradient-to-b from-[#1D1815]/95 via-[#14110F]/95 to-[#1A1512]/95 text-center space-y-3 shadow-xl max-w-2xl mx-auto"
      data-testid="islamic-blessings-banner"
    >
      <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-[#D5B490]">
        <Sparkles className="w-3.5 h-3.5" style={{ color: accentColor }} />
        <span>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>
        <Sparkles className="w-3.5 h-3.5" style={{ color: accentColor }} />
      </div>

      <blockquote className="text-sm sm:text-base font-arabic text-[#FBF8F3] leading-loose px-2">
        «وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً»
      </blockquote>

      <div className="text-[11px] font-semibold text-[#D5B490]/85 font-arabic">
        {isAr ? "سورة الروم · آية ٢١ — بارك الله لهما وبارك عليهما وجمع بينهما في خير" : "Surah Ar-Rum · Verse 21"}
      </div>

      <div className="flex items-center justify-center gap-2.5 pt-1">
        <span className="w-12 h-px" style={{ backgroundColor: `${accentColor}66` }} />
        <Heart className="w-3.5 h-3.5 fill-[#FB7185]/35 text-[#FB7185]" />
        <span className="w-12 h-px" style={{ backgroundColor: `${accentColor}66` }} />
      </div>
    </div>
  );
}
