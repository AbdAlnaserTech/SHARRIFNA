"use client";

import React from "react";

export interface InvailixEmblemProps {
  size?: number;
  className?: string;
  theme?: "gold" | "white" | "dark" | "monochrome";
}

/**
 * INVAILIX Official Vector Emblem
 * Inspired by Luxury Invitations, AI Intelligence, and Connected Event Management.
 * 100% Alpha Transparent SVG with zero raster dependencies.
 */
export const InvailixEmblem: React.FC<InvailixEmblemProps> = ({
  size = 36,
  className = "",
  theme = "gold",
}) => {
  const uniqueId = React.useId().replace(/:/g, "");

  // Theme-dependent colors & gradients
  const isWhite = theme === "white";
  const isDark = theme === "dark";
  const isMono = theme === "monochrome";

  const linearGradId = `invGoldLinear_${uniqueId}`;
  const orbitGradId = `invOrbitGrad_${uniqueId}`;
  const starGlowId = `invStarGlow_${uniqueId}`;

  const strokeMain = isWhite
    ? "#F7F3ED"
    : isDark
    ? "#0B0B0F"
    : isMono
    ? "#D4D0CD"
    : `url(#${linearGradId})`;

  const strokeOrbit = isWhite
    ? "rgba(247, 243, 237, 0.7)"
    : isDark
    ? "rgba(11, 11, 15, 0.7)"
    : isMono
    ? "rgba(212, 208, 205, 0.6)"
    : `url(#${orbitGradId})`;

  const starFill = isWhite
    ? "#F7F3ED"
    : isDark
    ? "#0B0B0F"
    : isMono
    ? "#FFFFFF"
    : `url(#${starGlowId})`;

  const cardFill = isDark ? "#FFFFFF" : "#17171C";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-300 hover:scale-[1.04] ${className}`}
      aria-hidden="true"
    >
      <defs>
        {/* Luxury Champagne Metallic Gradient */}
        <linearGradient id={linearGradId} x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#FFF7ED" />
          <stop offset="25%" stopColor="#E8C996" />
          <stop offset="60%" stopColor="#D9B779" />
          <stop offset="85%" stopColor="#C7A06B" />
          <stop offset="100%" stopColor="#8A6740" />
        </linearGradient>

        {/* Dynamic AI Connection Orbit Gradient */}
        <linearGradient id={orbitGradId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#D9B779" stopOpacity="0.25" />
          <stop offset="35%" stopColor="#FFF7ED" stopOpacity="0.95" />
          <stop offset="70%" stopColor="#C7A06B" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#D9B779" stopOpacity="0.15" />
        </linearGradient>

        {/* Radial AI Nexus Star Glow */}
        <radialGradient id={starGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#FFF7ED" />
          <stop offset="80%" stopColor="#D9B779" />
          <stop offset="100%" stopColor="#C7A06B" stopOpacity="0.8" />
        </radialGradient>
      </defs>

      {/* 1. Celestial AI Connection Orbit (Sweeps in front & behind) */}
      <path
        d="M 16 74 C 10 52 28 30 58 24 C 92 18 108 34 102 56 C 98 72 80 88 50 94"
        stroke={strokeOrbit}
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      {/* 4 Connected Digital Nodes */}
      <circle cx="20" cy="66" r="2.8" fill={strokeMain} />
      <circle cx="58" cy="24" r="3.2" fill={strokeMain} />
      <circle cx="102" cy="46" r="2.8" fill={strokeMain} />
      <circle cx="50" cy="94" r="2.2" fill={strokeMain} />

      {/* 2. Elevated Event Schedule Pass / Card */}
      <rect
        x="36"
        y="35"
        width="48"
        height="35"
        rx="4"
        fill={cardFill}
        stroke={strokeMain}
        strokeWidth="1.6"
      />
      {/* Calendar Header Line */}
      <line x1="40" y1="44" x2="80" y2="44" stroke={strokeMain} strokeWidth="1.2" strokeOpacity="0.85" />
      {/* Event Schedule 6-Node Grid */}
      <circle cx="48" cy="52" r="1.5" fill={strokeMain} />
      <circle cx="60" cy="52" r="1.5" fill={strokeMain} />
      <circle cx="72" cy="52" r="1.5" fill={strokeMain} />
      <circle cx="48" cy="60" r="1.5" fill={strokeMain} />
      <circle cx="60" cy="60" r="1.5" fill={strokeMain} />
      <circle cx="72" cy="60" r="1.5" fill={strokeMain} />

      {/* 3. Luxury Origami Envelope Contour */}
      {/* Open Top Flap */}
      <path
        d="M 28 52 L 60 26 L 92 52"
        stroke={strokeMain}
        strokeWidth="2.2"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      {/* Lower Envelope Body Outline */}
      <path
        d="M 26 50 L 26 84 C 26 87.5 28.5 90 32 90 L 88 90 C 91.5 90 94 87.5 94 84 L 94 50"
        stroke={strokeMain}
        strokeWidth="2.4"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Fold Flaps Meeting in Center */}
      <path d="M 26 84 L 56 64" stroke={strokeMain} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 94 84 L 64 64" stroke={strokeMain} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M 26 50 L 60 76 L 94 50" stroke={strokeMain} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* 4. Nexus AI Diamond Star (Radiant Centerpiece) */}
      <path
        d="M 60 57 L 62.8 65.2 L 71 68 L 62.8 70.8 L 60 79 L 57.2 70.8 L 49 68 L 57.2 65.2 Z"
        fill={starFill}
      />
      {/* Core Star Highlight */}
      <circle cx="60" cy="68" r="1.4" fill="#FFFFFF" />
    </svg>
  );
};
