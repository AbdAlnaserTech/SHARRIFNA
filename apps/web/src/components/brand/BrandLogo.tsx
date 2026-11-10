"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { InvailixEmblem } from "./InvailixEmblem";
import { InvailixWordmark } from "./InvailixWordmark";

export type LogoVariant = "horizontal" | "stacked" | "emblem" | "icon" | "wordmark" | "compact";
export type LogoRenderMode = "vector" | "3d";
export type LogoTheme = "gold" | "white" | "dark" | "monochrome";

export interface BrandLogoProps {
  variant?: LogoVariant;
  renderMode?: LogoRenderMode;
  theme?: LogoTheme;
  className?: string;
  width?: number;
  height?: number;
  asLink?: boolean;
  priority?: boolean;
  showSubtitle?: boolean;
  subtitleType?: "ar" | "en" | "both";
}

/**
 * INVAILIX Official Brand Identity System
 * Defaults to 100% Native Vector SVG Emblem + Real HTML Typography Wordmark.
 * Guaranteed zero rectangular background artifacts and infinite Retina scalability.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = "horizontal",
  renderMode = "vector",
  theme = "gold",
  className = "",
  width,
  height,
  asLink = false,
  priority = true,
  showSubtitle = true,
  subtitleType = "ar",
}) => {
  const activeVariant: LogoVariant = variant === "icon" ? "emblem" : variant;

  // 1. DEFAULT VECTOR IMPLEMENTATION (Pure SVG + Real HTML/CSS Typography)
  if (renderMode === "vector") {
    let content: React.ReactNode = null;

    switch (activeVariant) {
      case "emblem":
        content = (
          <InvailixEmblem
            size={width || height || 38}
            theme={theme}
            className={className}
          />
        );
        break;

      case "wordmark":
        content = (
          <InvailixWordmark
            size="md"
            theme={theme}
            showSubtitle={showSubtitle}
            subtitleType={subtitleType}
            className={className}
          />
        );
        break;

      case "compact":
        content = (
          <div className={`inline-flex items-center gap-2 select-none ${className}`}>
            <InvailixEmblem size={28} theme={theme} />
            <InvailixWordmark size="sm" showSubtitle={false} theme={theme} />
          </div>
        );
        break;

      case "stacked":
        content = (
          <div className={`inline-flex flex-col items-center justify-center text-center select-none ${className}`}>
            <InvailixEmblem size={width ? Math.min(width, 68) : 58} theme={theme} className="mb-2 sm:mb-2.5" />
            <InvailixWordmark
              size="lg"
              theme={theme}
              showSubtitle={showSubtitle}
              subtitleType={subtitleType}
              className="items-center"
            />
          </div>
        );
        break;

      case "horizontal":
      default:
        content = (
          <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none ${className}`}>
            <InvailixEmblem size={height ? Math.max(30, height - 6) : 36} theme={theme} />
            <InvailixWordmark
              size="md"
              theme={theme}
              showSubtitle={showSubtitle}
              subtitleType={subtitleType}
            />
          </div>
        );
        break;
    }

    if (asLink) {
      return (
        <Link
          href="/"
          className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B779] rounded transition-transform hover:scale-[1.02] active:scale-[0.98]"
          aria-label="INVAILIX Home"
        >
          {content}
        </Link>
      );
    }

    return <>{content}</>;
  }

  // 2. LEGACY 3D ASSET FALLBACK (Used only when renderMode="3d" is explicitly requested)
  let src = "/brand/invailix_horizontal_gold.webp";
  let defaultWidth = 160;
  let defaultHeight = 48;
  const alt = "إنفايليكس | INVAILIX";

  switch (activeVariant) {
    case "emblem":
      src = "/brand/invailix_emblem_3d_transparent.webp";
      defaultWidth = 48;
      defaultHeight = 52;
      break;
    case "wordmark":
      src = "/brand/invailix_wordmark_3d_transparent.webp";
      defaultWidth = 145;
      defaultHeight = 39;
      break;
    case "stacked":
      src = "/brand/invailix_stacked_gold.webp";
      defaultWidth = 160;
      defaultHeight = 164;
      break;
    case "compact":
      src = "/brand/invailix_compact_gold.webp";
      defaultWidth = 125;
      defaultHeight = 39;
      break;
    case "horizontal":
    default:
      src = "/brand/invailix_horizontal_gold.webp";
      defaultWidth = 160;
      defaultHeight = 48;
      break;
  }

  const finalWidth = width || defaultWidth;
  const finalHeight = height || defaultHeight;

  let themeFilterClass = "";
  if (theme === "white") {
    themeFilterClass = "brightness-0 invert opacity-95";
  } else if (theme === "dark") {
    themeFilterClass = "brightness-75 contrast-125";
  } else if (theme === "monochrome") {
    themeFilterClass = "grayscale contrast-125";
  }

  const fallbackContent = (
    <span
      className={`relative inline-flex items-center justify-center select-none bg-transparent ${className}`}
      style={{
        width: width ? finalWidth : undefined,
        height: height ? finalHeight : undefined,
        maxWidth: "100%",
      }}
    >
      <Image
        src={src}
        alt={alt}
        width={finalWidth}
        height={finalHeight}
        className={`object-contain max-w-full h-auto bg-transparent ${themeFilterClass}`}
        priority={priority}
      />
    </span>
  );

  if (asLink) {
    return (
      <Link
        href="/"
        className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B779] rounded transition-transform hover:scale-[1.02] active:scale-[0.98]"
        aria-label="INVAILIX Home"
      >
        {fallbackContent}
      </Link>
    );
  }

  return fallbackContent;
};
