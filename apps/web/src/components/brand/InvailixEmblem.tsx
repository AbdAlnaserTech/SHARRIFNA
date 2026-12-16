"use client";

import React from "react";

export interface InvailixEmblemProps {
  size?: number;
  className?: string;
  theme?: "gold" | "white" | "dark" | "monochrome";
}

/**
 * INVAILIX Official Approved Vector Emblem
 * Derived directly from the approved identity package (icon.svg).
 * 100% Crisp Vector, zero raster dependencies, Retina/4K scalable.
 */
export const InvailixEmblem: React.FC<InvailixEmblemProps> = ({
  size = 36,
  className = "",
  theme = "gold",
}) => {
  const isWhite = theme === "white";
  const isDark = theme === "dark";
  const isMono = theme === "monochrome";

  const fillColor = isWhite
    ? "#FFFFFF"
    : isDark
    ? "#1B1917"
    : isMono
    ? "#D4D0CD"
    : "#C9A77E"; // Approved Brand Champagne Gold

  const height = Math.round((size * 250) / 360);

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 360 250"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-300 hover:scale-[1.04] ${className}`}
      aria-label="INVAILIX Emblem"
    >
      <g fill={fillColor}>
        <path d="M15 204 C45 216 66 198 91 160 L159 53 C174 30 193 31 209 57 L282 169 C292 185 302 194 316 194 C299 211 273 207 257 186 L184 74 C180 67 176 66 171 73 L102 175 C70 217 42 223 15 204Z" />
        <path d="M72 192 C110 157 143 140 179 140 C216 140 246 154 272 178 C242 159 215 157 187 160 C147 164 113 183 72 192Z" />
        <path d="M316 194 C306 187 303 175 303 159 L303 75 C303 48 317 34 338 32 L338 171 C338 186 330 193 316 194Z" />
      </g>
    </svg>
  );
};
