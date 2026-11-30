"use client";

import React from "react";

export interface InvailixWordmarkProps {
  size?: "sm" | "md" | "lg" | "xl";
  showSubtitle?: boolean;
  subtitleType?: "ar" | "en" | "both";
  theme?: "gold" | "white" | "dark" | "monochrome";
  className?: string;
}

/**
 * INVAILIX Official Wordmark
 * Clean, luxury typography matching the approved brand identity (logo_horizontal.svg).
 * Renders crisply across all resolutions with zero raster artifacts.
 */
export const InvailixWordmark: React.FC<InvailixWordmarkProps> = ({
  size = "md",
  showSubtitle = true,
  subtitleType = "ar",
  theme = "gold",
  className = "",
}) => {
  const isWhite = theme === "white";
  const isDark = theme === "dark";
  const isMono = theme === "monochrome";

  const sizeClasses = {
    sm: "text-[13px] sm:text-sm tracking-[0.24em]",
    md: "text-base sm:text-[18px] tracking-[0.26em]",
    lg: "text-xl sm:text-2xl tracking-[0.28em]",
    xl: "text-2xl sm:text-3xl tracking-[0.30em]",
  };

  const textClass = isWhite
    ? "text-white"
    : isDark
    ? "text-[#111827]"
    : isMono
    ? "text-[#D4D0CD]"
    : "text-[#111827]"; // High-contrast crisp luxury dark text for prestige readability

  const subtitleClass = isWhite
    ? "text-white/80"
    : isDark
    ? "text-[#C9A77E]"
    : isMono
    ? "text-[#D4D0CD]/75"
    : "text-[#C9A77E]"; // Approved Champagne Gold

  return (
    <div className={`inline-flex flex-col select-none leading-none ${className}`}>
      <span className={`font-sans font-bold uppercase transition-colors ${sizeClasses[size]} ${textClass}`}>
        INVAILIX
      </span>

      {showSubtitle && subtitleType === "ar" && (
        <span
          className={`font-arabic font-medium text-[10px] sm:text-[11px] tracking-[0.16em] mt-1 ${subtitleClass}`}
        >
          إنفايليكس
        </span>
      )}

      {showSubtitle && subtitleType === "en" && (
        <span
          className={`font-sans font-medium text-[8px] sm:text-[9px] tracking-[0.24em] uppercase mt-1 ${subtitleClass}`}
        >
          EventTech Platform
        </span>
      )}

      {showSubtitle && subtitleType === "both" && (
        <div className="flex items-center gap-1.5 mt-1">
          <span className={`font-arabic font-medium text-[10px] tracking-[0.16em] ${subtitleClass}`}>
            إنفايليكس
          </span>
          <span className="text-[#C9A77E]/50 text-[9px]">•</span>
          <span className={`font-sans text-[8px] tracking-[0.2em] uppercase ${subtitleClass}`}>
            EventTech
          </span>
        </div>
      )}
    </div>
  );
};
