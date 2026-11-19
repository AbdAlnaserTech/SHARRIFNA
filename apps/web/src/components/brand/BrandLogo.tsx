"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { InvailixEmblem } from "./InvailixEmblem";
import { InvailixWordmark } from "./InvailixWordmark";

export type LogoVariant = "horizontal" | "stacked" | "emblem" | "icon" | "wordmark" | "compact";
export type LogoRenderMode = "vector" | "svg-file" | "png";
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

  if (renderMode === "svg-file") {
    const src = "/brand/invailix_logo_horizontal.svg";
    const imgWidth = width || 180;
    const imgHeight = height || Math.round((imgWidth * 300) / 1300);

    const content = (
      <Image
        src={src}
        alt="INVAILIX | إنفايليكس"
        width={imgWidth}
        height={imgHeight}
        priority={priority}
        className={`h-auto object-contain ${className}`}
      />
    );

    if (asLink) {
      return (
        <Link
          href="/"
          className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A77E] rounded transition-transform hover:scale-[1.02] active:scale-[0.98]"
          aria-label="INVAILIX Home"
        >
          {content}
        </Link>
      );
    }

    return content;
  }

  // Pure Vector Implementation (SVG Emblem + Styled Wordmark)
  let content: React.ReactNode = null;

  switch (activeVariant) {
    case "emblem":
      content = (
        <InvailixEmblem
          size={width || height || 36}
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
          <InvailixEmblem size={26} theme={theme} />
          <InvailixWordmark size="sm" showSubtitle={false} theme={theme} />
        </div>
      );
      break;

    case "stacked":
      content = (
        <div className={`inline-flex flex-col items-center justify-center text-center select-none ${className}`}>
          <InvailixEmblem size={width ? Math.min(width, 60) : 50} theme={theme} className="mb-2" />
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
        <div className={`inline-flex items-center gap-3 select-none ${className}`}>
          <InvailixEmblem size={height ? Math.max(32, height - 4) : 38} theme={theme} />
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
        className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A77E] rounded transition-transform hover:scale-[1.02] active:scale-[0.98]"
        aria-label="INVAILIX Home"
      >
        {content}
      </Link>
    );
  }

  return <>{content}</>;
};
