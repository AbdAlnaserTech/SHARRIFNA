"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

export interface BrandLogoProps {
  variant?: "horizontal" | "stacked" | "icon";
  theme?: "gold" | "dark" | "light";
  className?: string;
  width?: number;
  height?: number;
  asLink?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = "horizontal",
  theme = "gold",
  className = "",
  width,
  height,
  asLink = false,
}) => {
  // Determine asset path based on variant & theme
  let src = "/brand/single-line_lockup.svg";
  let defaultWidth = 180;
  let defaultHeight = 48;

  if (variant === "icon") {
    src = "/brand/symbol_logo.svg";
    defaultWidth = 44;
    defaultHeight = 60;
  } else if (variant === "stacked") {
    src = theme === "dark" ? "/brand/black_version.svg" : "/brand/gold.svg";
    defaultWidth = 140;
    defaultHeight = 180;
  } else {
    // horizontal
    if (theme === "dark") {
      src = "/brand/black_version.svg";
    } else {
      src = "/brand/single-line_lockup.svg";
    }
    defaultWidth = 180;
    defaultHeight = 52;
  }

  const finalWidth = width || defaultWidth;
  const finalHeight = height || defaultHeight;

  const content = (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: finalWidth, height: finalHeight }}
    >
      <Image
        src={src}
        alt="شَرِّفنا | SHARRIFNA"
        width={finalWidth}
        height={finalHeight}
        className="object-contain w-full h-full drop-shadow-[0_2px_8px_rgba(188,147,104,0.15)]"
        priority
      />
    </div>
  );

  if (asLink) {
    return (
      <Link href="/" className="inline-block transition-transform hover:scale-[1.02] active:scale-[0.98]">
        {content}
      </Link>
    );
  }

  return content;
};
