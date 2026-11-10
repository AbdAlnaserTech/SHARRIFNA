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
 * INVAILIX Official Real-Typography Wordmark
 * Renders crisp, scalable HTML/CSS luxury typography with zero raster artifacts.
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
    sm: "text-[13px] sm:text-sm tracking-[0.22em]",
    md: "text-base sm:text-[17px] tracking-[0.24em]",
    lg: "text-xl sm:text-2xl tracking-[0.26em]",
    xl: "text-2xl sm:text-3xl tracking-[0.28em]",
  };

  const textGradClass = isWhite
    ? "text-[#F7F3ED]"
    : isDark
    ? "text-[#0B0B0F]"
    : isMono
    ? "text-[#D4D0CD]"
    : "bg-gradient-to-r from-[#FFF7ED] via-[#E8C996] to-[#C7A06B] bg-clip-text text-transparent";

  const subtitleGradClass = isWhite
    ? "text-[#F7F3ED]/80"
    : isDark
    ? "text-[#0B0B0F]/80"
    : isMono
    ? "text-[#D4D0CD]/75"
    : "text-[#D9B779]/90";

  return (
    <div className={`inline-flex flex-col select-none leading-none ${className}`}>
      <span className={`font-sans font-bold uppercase transition-colors ${sizeClasses[size]} ${textGradClass}`}>
        INVAILIX
      </span>

      {showSubtitle && subtitleType === "ar" && (
        <span
          className={`font-arabic font-medium text-[9px] sm:text-[10px] tracking-[0.18em] mt-0.5 sm:mt-1 ${subtitleGradClass}`}
        >
          إنفايليكس
        </span>
      )}

      {showSubtitle && subtitleType === "en" && (
        <span
          className={`font-sans font-medium text-[7px] sm:text-[8px] tracking-[0.26em] uppercase mt-0.5 sm:mt-1 ${subtitleGradClass}`}
        >
          Smart Invitations & Event Management
        </span>
      )}

      {showSubtitle && subtitleType === "both" && (
        <div className="flex items-center gap-1.5 mt-0.5 sm:mt-1">
          <span className={`font-arabic font-medium text-[9px] tracking-[0.16em] ${subtitleGradClass}`}>
            إنفايليكس
          </span>
          <span className="text-[#D9B779]/40 text-[9px]">•</span>
          <span className={`font-sans text-[7px] tracking-[0.2em] uppercase ${subtitleGradClass}`}>
            EventTech
          </span>
        </div>
      )}
    </div>
  );
};
